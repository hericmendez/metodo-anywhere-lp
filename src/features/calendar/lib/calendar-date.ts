/**
 * Utilitários de datas civis para o calendário (Fase 3).
 *
 * Princípios:
 * - Uma data civil é um trio `{year, month, day}` ("2027-01-15"), não um
 *   instante. Nunca usar `new Date("YYYY-MM-DD")` (interpretado como UTC à
 *   meia-noite e deslocado pelo fuso local) nem extrair componentes locais
 *   de um instante UTC.
 * - "Hoje" e o horário atual são sempre obtidos com
 *   `Intl.DateTimeFormat` no fuso de negócio (`America/Sao_Paulo`),
 *   portanto o resultado não depende do fuso do dispositivo.
 * - Aritmética de dias usa o algoritmo civil de Howard Hinnant
 *   (days-from-civil), exato em viradas de mês/ano e anos bissextos.
 * - Comparações de horário comparam strings civis `HH:mm` /
 *   `YYYY-MM-DD` lexicamente (válido para estes formatos com zero à
 *   esquerda) contra o instante atual também convertido para o fuso de
 *   negócio. O Brasil não observa horário de verão desde 2019, então a
 *   comparação civil local é suficiente e determinística.
 */

export interface CivilDate {
  year: number;
  month: number; // 1–12
  day: number; // 1–31
}

export const BUSINESS_TIME_ZONE = "America/Sao_Paulo";

const WEEKDAY_MONTH_NAMES_PT_BR = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
] as const;

export function formatCivil(date: CivilDate): string {
  const y = String(date.year).padStart(4, "0");
  const m = String(date.month).padStart(2, "0");
  const d = String(date.day).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseCivil(value: string): CivilDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (match === null) return null;
  const date = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
  // Valida existência real (rejeita 2027-02-30 etc.) via ida e volta pelo serial.
  if (formatCivil(civilFromDays(daysFromCivil(date))) !== value) return null;
  return date;
}

export function isValidCivilString(value: string): boolean {
  return parseCivil(value) !== null;
}

/** Dias desde 1970-01-01 (a civil epoch do algoritmo de Hinnant). */
export function daysFromCivil({ year, month, day }: CivilDate): number {
  const y = month <= 2 ? year - 1 : year;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400; // [0, 399]
  const mp = month > 2 ? month - 3 : month + 9; // mar=0 … fev=11
  const doy = Math.floor((153 * mp + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

export function civilFromDays(serial: number): CivilDate {
  const z = serial + 719468;
  const era = Math.floor(z / 146097);
  const doe = z - era * 146097; // [0, 146096]
  const yoe = Math.floor(
    (doe -
      Math.floor(doe / 1460) +
      Math.floor(doe / 36524) -
      Math.floor(doe / 146096)) /
      365,
  );
  const y = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153); // mar=0 … fev=11
  const day = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  return { year: month <= 2 ? y + 1 : y, month, day };
}

export function addDays(date: CivilDate, amount: number): CivilDate {
  return civilFromDays(daysFromCivil(date) + amount);
}

/** Diferença em dias entre duas datas civis (b − a). */
export function diffDays(a: CivilDate, b: CivilDate): number {
  return daysFromCivil(b) - daysFromCivil(a);
}

export function compareCivil(a: CivilDate, b: CivilDate): number {
  return daysFromCivil(a) - daysFromCivil(b);
}

/** Dia da semana com segunda-feira = 0 … domingo = 6. */
export function weekdayMondayFirst(date: CivilDate): number {
  // 1970-01-01 (serial 0) era quinta-feira → índice 3 começando na segunda.
  return (((daysFromCivil(date) + 3) % 7) + 7) % 7;
}

const partsFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: BUSINESS_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/** Data civil de "hoje" em America/Sao_Paulo para o instante informado. */
export function todayCivil(now: Date = new Date()): CivilDate {
  const parts = partsFormatter.formatToParts(now);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value);
  return { year: get("year"), month: get("month"), day: get("day") };
}

export interface CivilNow {
  date: CivilDate;
  /** Minutos desde meia-noite local (00:00–23:59) em America/Sao_Paulo. */
  minutes: number;
  /** Segundos desde meia-noite local. */
  seconds: number;
}

/** Instante atual convertido para data+hora civis de negócio. */
export function nowCivil(now: Date = new Date()): CivilNow {
  const parts = partsFormatter.formatToParts(now);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value);
  const hour = get("hour") % 24;
  const minute = get("minute");
  const second = get("second");
  return {
    date: { year: get("year"), month: get("month"), day: get("day") },
    minutes: hour * 60 + minute,
    seconds: hour * 3600 + minute * 60 + second,
  };
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":");
  return Number(h) * 60 + Number(m ?? 0);
}

/** Janela de `days` dias civis inclusivos começando em `start`. */
export function generateWindow(start: CivilDate, days: number): CivilDate[] {
  return Array.from({ length: days }, (_, i) => addDays(start, i));
}

export type CalendarCell =
  { kind: "day"; date: CivilDate; serial: number } | { kind: "blank" };

/**
 * Monta a grade visual: células de preenchimento para alinhar a primeira
 * semana (segunda-feira primeiro) e completar a última linha.
 * Retorna no máximo 6 linhas × 7 colunas.
 */
export function buildGrid(window: CivilDate[]): CalendarCell[][] {
  const leadingBlanks =
    window.length > 0 ? weekdayMondayFirst(window[0] as CivilDate) : 0;
  const cells: CalendarCell[] = [
    ...Array.from({ length: leadingBlanks }, (): CalendarCell => ({
      kind: "blank",
    })),
    ...window.map((date): CalendarCell => ({
      kind: "day",
      date,
      serial: daysFromCivil(date),
    })),
  ];

  while (cells.length % 7 !== 0) cells.push({ kind: "blank" });

  const rows: CalendarCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) rows.push(cells.slice(i, i + 7));
  return rows;
}

/** "15 de janeiro" — nome acessível e rótulo do dia. */
export function formatDayMonthPtBr(date: CivilDate): string {
  return `${date.day} de ${WEEKDAY_MONTH_NAMES_PT_BR[date.month - 1] ?? ""}`;
}

/** "quarta-feira, 15 de janeiro" via Intl já no fuso de negócio. */
export function formatLongDatePtBr(date: CivilDate): string {
  const monthName = WEEKDAY_MONTH_NAMES_PT_BR[date.month - 1] ?? "";
  // Serial → instante ao meio-dia UTC apenas como âncora de cálculo do dia
  // da semana; o rótulo é montado a partir da data civil, sem conversão local.
  const weekdayIndex = weekdayMondayFirst(date);
  const weekdayNames = [
    "segunda-feira",
    "terça-feira",
    "quarta-feira",
    "quinta-feira",
    "sexta-feira",
    "sábado",
    "domingo",
  ];
  return `${weekdayNames[weekdayIndex]}, ${date.day} de ${monthName}`;
}
