import { demoEvents } from "@/mocks/demo-data";

import type { PublicEvent } from "../../../../shared/events-contract";

/** Quantidade máxima de cards na seção compacta da landing page. */
export const MAX_HIGHLIGHT_CARDS = 3;

/** Forma única consumida pelos cards da Agenda (reais ou fallback demonstrativo). */
export interface AgendaCardEvent {
  id: string;
  title: string;
  topic: string;
  description: string | null;
  speaker: string;
  speakerDescription: string | null;
  modality: "online" | "presencial";
  date: string;
  startTime: string;
  endTime: string;
}

export function compareAgendaEvents(
  a: Pick<AgendaCardEvent, "date" | "startTime">,
  b: Pick<AgendaCardEvent, "date" | "startTime">,
): number {
  return a.date === b.date
    ? a.startTime.localeCompare(b.startTime)
    : a.date.localeCompare(b.date);
}

/**
 * Fallback DEMONSTRATIVO da landing: eventos fictícios de
 * `src/mocks/demo-data.ts` (futuros e em andamento, nunca encerrados),
 * em ordem cronológica de realização. O contrato público não tem
 * `publishedAt`/`createdAt`, então nada aqui afirma "recência de
 * inclusão" — são tratados como próximos eventos.
 */
export function getDemoFallbackCards(): AgendaCardEvent[] {
  return demoEvents
    .filter((event) => event.occurrence !== "encerrada")
    .map<AgendaCardEvent>((event) => ({
      id: event.id,
      title: event.title,
      topic: event.topic,
      description: event.description,
      speaker: event.speaker,
      speakerDescription: event.speakerRole,
      modality: event.modality === "Presencial" ? "presencial" : "online",
      date: event.date,
      startTime: event.startTime,
      endTime: event.endTime,
    }))
    .sort(compareAgendaEvents)
    .slice(0, MAX_HIGHLIGHT_CARDS);
}

/** Normaliza eventos reais do contrato para os cards (ordem cronológica, máx. 3). */
export function toRealAgendaCards(events: PublicEvent[]): AgendaCardEvent[] {
  return events
    .map<AgendaCardEvent>((event) => ({
      id: event.id,
      title: event.title,
      topic: event.topic,
      description: event.description ?? null,
      speaker: event.speaker,
      speakerDescription: event.speakerDescription ?? null,
      modality: event.modality,
      date: event.date,
      startTime: event.startTime,
      endTime: event.endTime,
    }))
    .sort(compareAgendaEvents)
    .slice(0, MAX_HIGHLIGHT_CARDS);
}
