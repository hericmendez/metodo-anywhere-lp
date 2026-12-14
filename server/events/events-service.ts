import {
  eventsResponseSchema,
  publicEventSchema,
  type EventsResponse,
  type PublicEvent,
} from "../../shared/events-contract";

/**
 * Serviço de integração da agenda (server-side, portável).
 *
 * Responsável por: montar a chamada ao Google Apps Script (URL + segredo
 * compartilhado), aplicar timeout, validar a resposta com o contrato
 * público, filtrar/normalizar e cachear por intervalo por ~5 minutos.
 *
 * Não conhece HTTP, Vercel nem React: no VPS futuro, um servidor Node
 * convencional apenas instanciará esta mesma classe e exporá outro
 * adaptador HTTP fino (ver `docs/GOOGLE_SHEETS_SETUP.md`).
 */

export interface EventsServiceConfig {
  /** URL do Web App do Apps Script (somente servidor). */
  appsScriptUrl: string;
  /** Segredo compartilhado com o Apps Script (somente servidor via env). */
  sharedSecret: string;
  cacheTtlMs?: number;
  fetchTimeoutMs?: number;
}

export type FetchEventsResult =
  | { ok: true; response: EventsResponse }
  | {
      ok: false;
      errorCode: "EVENT_SOURCE_UNAVAILABLE" | "EVENT_SOURCE_INVALID_RESPONSE";
    };

const DEFAULT_CACHE_TTL_MS = 5 * 60 * 1000;
const DEFAULT_TIMEOUT_MS = 8_000;

interface CacheEntry {
  expiresAt: number;
  events: PublicEvent[];
  updatedAt: string;
}

const nonPublicEventSchema = publicEventSchema.strip();

export class EventsService {
  private readonly cache = new Map<string, CacheEntry>();

  constructor(
    private readonly config: EventsServiceConfig,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}

  get isConfigured(): boolean {
    return (
      this.config.appsScriptUrl.trim() !== "" &&
      this.config.sharedSecret.trim() !== ""
    );
  }

  async fetchEvents(from: string, to: string): Promise<FetchEventsResult> {
    if (!this.isConfigured) {
      return { ok: false, errorCode: "EVENT_SOURCE_UNAVAILABLE" };
    }

    const cacheKey = `${from}..${to}`;
    const cached = this.cache.get(cacheKey);
    const ttl = this.config.cacheTtlMs ?? DEFAULT_CACHE_TTL_MS;
    if (cached && cached.expiresAt > Date.now()) {
      return {
        ok: true,
        response: {
          events: cached.events,
          updatedAt: cached.updatedAt,
          timeZone: "America/Sao_Paulo",
          range: { from, to },
        },
      };
    }

    let payload: unknown;
    try {
      const url = new URL(this.config.appsScriptUrl);
      url.searchParams.set("from", from);
      url.searchParams.set("to", to);
      url.searchParams.set("key", this.config.sharedSecret);
      const response = await this.fetchImpl(url, {
        method: "GET",
        headers: { Accept: "application/json" },
        redirect: "follow",
        signal: AbortSignal.timeout(
          this.config.fetchTimeoutMs ?? DEFAULT_TIMEOUT_MS,
        ),
      });
      if (!response.ok) {
        return { ok: false, errorCode: "EVENT_SOURCE_UNAVAILABLE" };
      }
      payload = await response.json();
    } catch {
      return { ok: false, errorCode: "EVENT_SOURCE_UNAVAILABLE" };
    }

    // O Apps Script sempre responde 200; erros vêm no corpo {error:{...}}.
    if (typeof payload === "object" && payload !== null && "error" in payload) {
      return { ok: false, errorCode: "EVENT_SOURCE_UNAVAILABLE" };
    }

    const parsed = eventsResponseSchema.safeParse(payload);
    if (!parsed.success) {
      return { ok: false, errorCode: "EVENT_SOURCE_INVALID_RESPONSE" };
    }

    // Defesa em profundidade: revalida cada evento e remove qualquer campo
    // fora do contrato público antes de entregar ao cliente.
    // Também descarta eventos fora de [from, to] mesmo se a fonte os devolver:
    // a comparação é lexicográfica sobre datas civis ISO (AAAA-MM-DD), sem
    // conversão de fuso — portanto não desloca dias.
    const events = parsed.data.events
      .map((event) => nonPublicEventSchema.safeParse(event))
      .filter((result) => result.success)
      .map((result) => result.data)
      .filter((event) => event.date >= from && event.date <= to);

    const updatedAt = new Date().toISOString();
    this.cache.set(cacheKey, {
      expiresAt: Date.now() + ttl,
      events,
      updatedAt,
    });

    return {
      ok: true,
      response: {
        events,
        updatedAt,
        timeZone: "America/Sao_Paulo",
        range: { from, to },
      },
    };
  }

  /** Invalidação manual do cache em memória (operação/testes). */
  clearCache(): void {
    this.cache.clear();
  }
}
