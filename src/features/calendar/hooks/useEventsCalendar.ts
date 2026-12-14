import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { PublicEvent } from "../../../../shared/events-contract";
import { CALENDAR_WINDOW_DAYS } from "../../../../shared/events-contract";

import {
  addDays,
  buildGrid,
  formatCivil,
  generateWindow,
  nowCivil,
  parseCivil,
  todayCivil,
  type CalendarCell,
  type CivilDate,
  type CivilNow,
} from "../lib/calendar-date";
import { getEventStatus, groupEventsByDate } from "../lib/event-status";
import { fetchEvents } from "../services/events-service";

export type CalendarLoadState = "loading" | "success" | "error";

interface UseEventsCalendarResult {
  window: CivilDate[];
  grid: CalendarCell[][];
  eventsByDate: Map<string, PublicEvent[]>;
  visibleEventsByDate: Map<string, PublicEvent[]>;
  state: CalendarLoadState;
  selectedDate: string;
  previewDate: string | null;
  activeDate: string;
  now: CivilNow;
  retry: () => void;
  selectDay: (dateIso: string) => void;
  previewDay: (dateIso: string | null) => void;
}

const TEMPORAL_REFRESH_MS = 60_000;

/**
 * Estado do calendário: busca a janela de 30 dias em America/Sao_Paulo,
 * mantém seleção independente do hover e reclassifica eventos
 * (futuro/em andamento/encerrado) a cada minuto e ao voltar à aba —
 * sem refazer a consulta à API a cada atualização temporal.
 */
export function useEventsCalendar(): UseEventsCalendarResult {
  const [state, setState] = useState<CalendarLoadState>("loading");
  const [events, setEvents] = useState<PublicEvent[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState<CivilNow>(() => nowCivil());
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    formatCivil(todayCivil()),
  );
  const [previewDate, setPreviewDate] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  // Início da janela corrente (ISO civil). Só muda em retry manual ou na
  // virada do dia civil detectada pelo tick/visibilitychange (ver abaixo).
  const [windowStart, setWindowStart] = useState<string>(() =>
    formatCivil(todayCivil()),
  );
  const windowStartRef = useRef(windowStart);

  const windowDays = useMemo(() => {
    const start = parseCivil(windowStart) ?? todayCivil();
    return generateWindow(start, CALENDAR_WINDOW_DAYS);
    // `attempt` força recomposição no retry mesmo dentro do mesmo dia.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [windowStart, attempt]);

  const grid = useMemo(() => buildGrid(windowDays), [windowDays]);

  useEffect(() => {
    const controller = new AbortController();
    abortRef.current = controller;

    const from = formatCivil(windowDays[0] as CivilDate);
    const to = formatCivil(windowDays[windowDays.length - 1] as CivilDate);

    fetchEvents(from, to, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      if (result.ok) {
        setEvents(result.data.events);
        setState("success");
      } else {
        setState("error");
      }
    });

    return () => controller.abort();
  }, [windowDays]);

  // Atualização temporal moderada: reclassifica eventos sem nova consulta,
  // EXCETO na virada do dia civil, quando a janela inteira muda de lugar.
  useEffect(() => {
    const tick = () => {
      const civilNow = nowCivil();
      setNow(civilNow);
      const todayIso = formatCivil(civilNow.date);
      if (todayIso !== windowStartRef.current) {
        // Virada do dia com a página aberta: nova janela de 30 dias e nova
        // consulta (uma única vez — a guarda pelo ref evita duplicidade).
        windowStartRef.current = todayIso;
        setWindowStart(todayIso);
        setPreviewDate(null);
        setSelectedDate((previous) => {
          const start = parseCivil(todayIso);
          const prev = parseCivil(previous);
          if (!start || !prev) return todayIso;
          const within =
            prev >= parseCivil(todayIso)! &&
            formatCivil(addDays(start, CALENDAR_WINDOW_DAYS - 1)) >= previous;
          return within ? previous : todayIso;
        });
        setState("loading");
        setAttempt((value) => value + 1);
      }
    };
    const interval = window.setInterval(tick, TEMPORAL_REFRESH_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const retry = useCallback(() => {
    abortRef.current?.abort();
    const todayIso = formatCivil(todayCivil());
    windowStartRef.current = todayIso;
    setWindowStart(todayIso);
    setState("loading");
    setPreviewDate(null);
    setSelectedDate(todayIso);
    setAttempt((value) => value + 1);
  }, []);

  const selectDay = useCallback((dateIso: string) => {
    setSelectedDate(dateIso);
  }, []);

  const previewDay = useCallback((dateIso: string | null) => {
    setPreviewDate(dateIso);
  }, []);

  const eventsByDate = useMemo(() => groupEventsByDate(events), [events]);

  const visibleEventsByDate = useMemo(() => {
    const filtered = new Map<string, PublicEvent[]>();
    for (const [date, dayEvents] of eventsByDate) {
      const visible = dayEvents.filter(
        (event) => getEventStatus(event, now) !== "ended",
      );
      if (visible.length > 0) filtered.set(date, visible);
    }
    return filtered;
  }, [eventsByDate, now]);

  return {
    window: windowDays,
    grid,
    eventsByDate,
    visibleEventsByDate,
    state,
    selectedDate,
    previewDate,
    activeDate: previewDate ?? selectedDate,
    now,
    retry,
    selectDay,
    previewDay,
  };
}
