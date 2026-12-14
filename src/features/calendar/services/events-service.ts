import {
  eventsResponseSchema,
  type EventsResponse,
} from "../../../../shared/events-contract";

/**
 * Cliente da agenda: consome somente `GET /api/events` (contrato público).
 * O frontend nunca conhece a URL do Apps Script nem qualquer segredo.
 */

export type FetchEventsOutcome =
  | { ok: true; data: EventsResponse }
  | { ok: false; error: "unavailable" | "invalid_response" };

export const EVENTS_FETCH_TIMEOUT_MS = 10_000;

/**
 * Combina o signal do chamador (cancelamento por desmontagem/substituição)
 * com um timeout próprio, sem depender de `AbortSignal.any`:
 * o que disparar primeiro vence; o timer é sempre limpo ao final.
 */
function combineWithTimeout(
  external: AbortSignal | undefined,
  timeoutMs: number,
): { signal: AbortSignal; cleanup: () => void } {
  const controller = new AbortController();

  if (external?.aborted) {
    controller.abort(external.reason);
    return { signal: controller.signal, cleanup: () => undefined };
  }

  const onExternalAbort = () => controller.abort(external?.reason);
  external?.addEventListener("abort", onExternalAbort, { once: true });
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  return {
    signal: controller.signal,
    cleanup: () => {
      clearTimeout(timer);
      external?.removeEventListener("abort", onExternalAbort);
    },
  };
}

export async function fetchEvents(
  from: string,
  to: string,
  externalSignal?: AbortSignal,
): Promise<FetchEventsOutcome> {
  const query = new URLSearchParams({ from, to });
  const { signal, cleanup } = combineWithTimeout(
    externalSignal,
    EVENTS_FETCH_TIMEOUT_MS,
  );

  let response: Response;
  try {
    response = await fetch(`/api/events?${query.toString()}`, {
      headers: { Accept: "application/json" },
      signal,
    });
  } catch {
    // Timeout, cancelamento externo e falha de rede convergem para
    // "indisponível": a UI mostra erro com retry, nunca fica carregando.
    cleanup();
    return { ok: false, error: "unavailable" };
  }
  cleanup();

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return { ok: false, error: "invalid_response" };
  }

  if (!response.ok) {
    return { ok: false, error: "unavailable" };
  }

  const parsed = eventsResponseSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, error: "invalid_response" };
  }
  return { ok: true, data: parsed.data };
}
