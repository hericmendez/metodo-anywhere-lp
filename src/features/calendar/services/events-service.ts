import { z } from "zod";

import eventsData from "@/data/events.json";

import {
  BUSINESS_TIME_ZONE,
  publicEventSchema,
  type PublicEvent,
} from "../../../../shared/events-contract";

/**
 * Fonte local da agenda: `src/data/events.json`, versionado no repositório.
 * Adicionar um evento exige apenas editar o JSON e publicar uma nova
 * versão — sem planilha, Apps Script, API externa ou backend. O arquivo
 * é validado com Zod a cada carregamento; dado inválido vira estado de
 * erro tratado pela UI (nunca quebra a página).
 */

const eventsFileSchema = z.object({
  timeZone: z.literal(BUSINESS_TIME_ZONE),
  events: z.array(publicEventSchema),
});

export interface LoadedEvents {
  events: PublicEvent[];
  timeZone: typeof BUSINESS_TIME_ZONE;
}

export type LoadEventsOutcome =
  { ok: true; data: LoadedEvents } | { ok: false; error: "invalid_response" };

/**
 * Valida um payload bruto e devolve apenas os eventos dentro da janela
 * civil `[from, to]` (inclusiva), em ordem de data/horário. Datas civis
 * `YYYY-MM-DD` e horários `HH:mm` em `America/Sao_Paulo` (contrato).
 */
export function parseEventsPayload(
  payload: unknown,
  from: string,
  to: string,
): LoadEventsOutcome {
  const parsed = eventsFileSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, error: "invalid_response" };
  }
  const events = parsed.data.events
    .filter((event) => event.date >= from && event.date <= to)
    .sort((a, b) =>
      a.date === b.date
        ? a.startTime.localeCompare(b.startTime)
        : a.date.localeCompare(b.date),
    );
  return {
    ok: true,
    data: { events, timeZone: parsed.data.timeZone },
  };
}

/** Carrega a agenda local para a janela civil pedida. */
export function loadEvents(from: string, to: string): LoadEventsOutcome {
  return parseEventsPayload(eventsData, from, to);
}
