import type { PublicEvent } from "../../../../shared/events-contract";

import {
  compareCivil,
  parseCivil,
  timeToMinutes,
  type CivilNow,
} from "./calendar-date";

/**
 * Estado temporal de um evento em relação ao "agora" civil de negócio.
 *
 * A comparação combina a data civil do evento com o horário civil atual
 * (America/Sao_Paulo): antes do início = `upcoming`; entre início (inclusive)
 * e fim (exclusive) = `ongoing`; a partir do fim = `ended`.
 * Eventos que cruzam a meia-noite não fazem parte do contrato do MVP.
 */
export type EventTemporalStatus = "upcoming" | "ongoing" | "ended";

export function getEventStatus(
  event: PublicEvent,
  now: CivilNow,
): EventTemporalStatus {
  const eventDate = parseCivil(event.date);
  if (eventDate === null) return "ended";

  const byDate = compareCivil(eventDate, now.date);
  if (byDate > 0) return "upcoming";
  if (byDate < 0) return "ended";

  if (now.minutes < timeToMinutes(event.startTime)) return "upcoming";
  if (now.minutes < timeToMinutes(event.endTime)) return "ongoing";
  return "ended";
}

/** Ordena por data civil e depois horário de início (`HH:mm` lexicográfico). */
export function sortEvents(events: PublicEvent[]): PublicEvent[] {
  return [...events].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    if (a.startTime !== b.startTime) return a.startTime < b.startTime ? -1 : 1;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

/**
 * Agrupa eventos por data civil, já ordenados por horário dentro do dia.
 * Chave: string `YYYY-MM-DD` do evento.
 */
export function groupEventsByDate(
  events: PublicEvent[],
): Map<string, PublicEvent[]> {
  const grouped = new Map<string, PublicEvent[]>();
  for (const event of sortEvents(events)) {
    const list = grouped.get(event.date);
    if (list) list.push(event);
    else grouped.set(event.date, [event]);
  }
  return grouped;
}
