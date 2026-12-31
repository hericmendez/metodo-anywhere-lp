import { z } from "zod";

/**
 * Contrato público da agenda — esquema Zod dos eventos, compartilhado
 * entre o JSON local versionado (`src/data/events.json`) e o frontend.
 * Ver `docs/DATA_CONTRACTS.md`.
 *
 * Datas são datas CIVIS (`YYYY-MM-DD`) no fuso `America/Sao_Paulo` e
 * horários são strings locais `HH:mm` (24h). Nunca são instantes UTC.
 */

export const BUSINESS_TIME_ZONE = "America/Sao_Paulo";

const civilDatePattern = /^\d{4}-\d{2}-\d{2}$/;
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

function isRealCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (match === null) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1) return false;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    leap ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];
  return day <= (daysInMonth[month - 1] ?? 0);
}

const httpsUrl = z
  .string()
  .refine((value) => {
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return false;
    }
  }, "A URL deve usar HTTPS.")
  .nullable()
  .optional();

export const publicEventSchema = z.object({
  id: z.string().min(1),
  date: z
    .string()
    .regex(civilDatePattern)
    .refine(isRealCalendarDate, "Data civil inexistente."),
  startTime: z.string().regex(timePattern),
  endTime: z.string().regex(timePattern),
  title: z.string().min(1),
  topic: z.string().min(1),
  description: z.string().nullable().optional(),
  speaker: z.string().min(1),
  speakerDescription: z.string().nullable().optional(),
  modality: z.enum(["online", "presencial"]),
  participationUrl: httpsUrl,
});

export type PublicEvent = z.infer<typeof publicEventSchema>;

/** Janela pedida pelo frontend: exatamente 30 dias civis inclusivos. */
export const CALENDAR_WINDOW_DAYS = 30;

// Removidos na correção B4 (auditoria pré-commit), sem consumidores no
// projeto: eventsResponseSchema/eventsErrorSchema (contrato da antiga API
// /api/events), MAX_RANGE_DAYS e o campo registrationUrl (inscrições são
// via WhatsApp; participationUrl permanece para o acesso ao encontro).
