import {
  MAX_RANGE_DAYS,
  type EventsErrorBody,
} from "../../shared/events-contract";

import { EventsService } from "./events-service";

/**
 * Lógica HTTP do endpoint `/api/events`, independente de plataforma.
 *
 * Entrada: parâmetros `from`/`to` já extraídos da query string.
 * Saída: `{status, headers, body}` — o adaptador da Vercel (e, no futuro,
 * um servidor Node no VPS) apenas traduz esta estrutura para a resposta.
 */

export interface HttpResult {
  status: number;
  headers: Record<string, string>;
  body: unknown;
}

type Query = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value: string): boolean {
  if (!datePattern.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 0));
  return (
    date.getUTCFullYear() === y &&
    date.getUTCMonth() === (m ?? 0) - 1 &&
    date.getUTCDate() === d
  );
}

function daysBetweenInclusive(from: string, to: string): number {
  const parse = (s: string) => {
    const [y, m, d] = s.split("-").map(Number);
    return Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 0) / 86_400_000;
  };
  return Math.round(parse(to) - parse(from)) + 1;
}

function errorResult(
  status: number,
  code: EventsErrorBody["error"]["code"],
  message: string,
): HttpResult {
  return {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
    body: { error: { code, message } } satisfies EventsErrorBody,
  };
}

export async function handleEventsRequest(
  query: Query,
  service: EventsService,
): Promise<HttpResult> {
  const from = first(query.from);
  const to = first(query.to);

  if (!isRealDate(from) || !isRealDate(to) || from > to) {
    return errorResult(
      400,
      "INVALID_RANGE",
      "Informe um intervalo válido de datas (from e to em YYYY-MM-DD, from ≤ to).",
    );
  }

  if (daysBetweenInclusive(from, to) > MAX_RANGE_DAYS) {
    return errorResult(
      400,
      "INVALID_RANGE",
      `O intervalo máximo permitido é de ${MAX_RANGE_DAYS} dias.`,
    );
  }

  try {
    const result = await service.fetchEvents(from, to);

    if (!result.ok) {
      if (result.errorCode === "EVENT_SOURCE_INVALID_RESPONSE") {
        return errorResult(
          502,
          "EVENT_SOURCE_INVALID_RESPONSE",
          "A fonte de eventos retornou uma resposta inválida.",
        );
      }
      return errorResult(
        502,
        "EVENT_SOURCE_UNAVAILABLE",
        "Não foi possível consultar a agenda agora.",
      );
    }

    return {
      status: 200,
      headers: {
        "content-type": "application/json; charset=utf-8",
        // Cache de borda ~5 min; revalidação em background evita rajada ao Apps Script.
        "cache-control": "public, s-maxage=300, stale-while-revalidate=60",
      },
      body: result.response,
    };
  } catch {
    return errorResult(
      500,
      "INTERNAL_ERROR",
      "Erro interno ao consultar a agenda.",
    );
  }
}
