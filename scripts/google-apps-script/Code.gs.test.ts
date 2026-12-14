/**
 * Harness do Google Apps Script (M2 — Fase 3.1).
 *
 * Executa o `Code.gs` REAL em contexto `node:vm` com mocks de
 * SpreadsheetApp, CacheService, PropertiesService, Utilities e
 * ContentService. NÃO é homologação real: não reproduz fielmente quotas,
 * rede/redirects do Google nem o motor V8 do Apps Script. Os mocks
 * implementam apenas a superfície que o script usa.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

import { describe, expect, it, vi } from "vitest";

const CODE = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "Code.gs"),
  "utf8",
);
const SECRET = "segredo-de-teste";
const HEADERS = [
  "id",
  "data",
  "hora_inicio",
  "hora_fim",
  "titulo",
  "tema",
  "descricao",
  "especialista",
  "especialista_descricao",
  "modalidade",
  "link_participacao",
  "link_inscricao",
  "status",
];

type Cell = string | Date | null;
type Row = Cell[];

function spDate(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
): Date {
  // Data construída em UTC e formatada pelo mock em America/Sao_Paulo;
  // meio-dia UTC evita deslocamento de dia (-03:00) para datas civis.
  return new Date(Date.UTC(year, month - 1, day, hour + 3, minute));
}

function formatInSaoPaulo(date: Date, pattern: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return pattern
    .replace(
      "yyyy-MM-dd'T'HH:mm:ssXXX",
      `${get("year")}-${get("month")}-${get("day")}T${get("hour")}:${get("minute")}:${get("second")}-03:00`,
    )
    .replace("yyyy", get("year"))
    .replace("MM", get("month"))
    .replace("dd", get("day"))
    .replace("HH", get("hour"))
    .replace("mm", get("minute"));
}

interface HarnessOptions {
  rows?: Row[];
  secret?: string;
  cacheThrows?: boolean;
  cacheStore?: Map<string, string>;
}

function createHarness(options: HarnessOptions = {}) {
  const rows = options.rows ?? [HEADERS];
  const cacheStore = options.cacheStore ?? new Map<string, string>();
  const getValuesSpy = vi.fn(() => rows);

  const publicCache = {
    get: vi.fn((key: string) => {
      if (options.cacheThrows) throw new Error("cache indisponível");
      return cacheStore.get(key) ?? null;
    }),
    put: vi.fn((key: string, value: string) => {
      if (options.cacheThrows) throw new Error("cache indisponível");
      cacheStore.set(key, value);
    }),
  };

  const sandbox: Record<string, unknown> = {
    Date,
    console,
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (name: string) =>
          name === "SHARED_SECRET" ? (options.secret ?? SECRET) : null,
      }),
    },
    CacheService: { getPublicCache: () => publicCache },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({
        getSheetByName: () => ({
          getDataRange: () => ({
            getValues: getValuesSpy,
            // Se o script voltar a usar display values, o harness falha.
            getDisplayValues: () => {
              throw new Error("getDisplayValues não deve ser usado");
            },
          }),
        }),
      }),
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: "SHA_256" },
      computeDigest: (_algo: string, value: string) =>
        Array.from(createHash("sha256").update(value).digest()),
      formatDate: (date: Date, _tz: string, pattern: string) =>
        formatInSaoPaulo(date, pattern),
    },
    ContentService: {
      MimeType: { JSON: "application/json" },
      createTextOutput: (text: string) => ({
        setMimeType: () => ({ getContent: () => text }),
      }),
    },
  };

  vm.createContext(sandbox);
  vm.runInContext(CODE, sandbox, { filename: "Code.gs" });

  const doGet = sandbox.doGet as (event: {
    parameter: Record<string, string>;
  }) => { getContent: () => string };

  return { doGet, getValuesSpy, cacheStore, publicCache };
}

function callApi(
  harness: ReturnType<typeof createHarness>,
  overrides: Record<string, string> = {},
) {
  const event = {
    parameter: {
      key: SECRET,
      from: "2027-01-01",
      to: "2027-01-31",
      ...overrides,
    },
  };
  return JSON.parse(harness.doGet(event).getContent()) as {
    events?: Array<Record<string, unknown>>;
    error?: { code: string; message: string };
  };
}

function row(overrides: Partial<Record<string, Cell>> = {}): Row {
  const values: Record<string, Cell> = {
    id: "evt-1",
    data: spDate(2027, 1, 20),
    hora_inicio: spDate(2027, 1, 20, 19, 0),
    hora_fim: spDate(2027, 1, 20, 20, 0),
    titulo: "Encontro",
    tema: "Tema",
    descricao: "",
    especialista: "Thaíssa Ribeiro",
    especialista_descricao: "",
    modalidade: "online",
    link_participacao: "",
    link_inscricao: "",
    status: "publicado",
    ...overrides,
  };
  return HEADERS.map((h) => values[h] ?? "");
}

describe("Code.gs — autenticação (antes de qualquer leitura)", () => {
  it("segredo inválido: erro genérico e planilha nunca é lida", () => {
    const harness = createHarness({ rows: [HEADERS, row()] });
    const body = callApi(harness, { key: "errado" });
    expect(body.error?.code).toBe("EVENT_SOURCE_UNAVAILABLE");
    expect(harness.getValuesSpy).not.toHaveBeenCalled();
  });

  it("segredo ausente nas Script Properties: nega sem ler a planilha", () => {
    const harness = createHarness({ rows: [HEADERS, row()], secret: "" });
    const body = callApi(harness);
    expect(body.error?.code).toBe("EVENT_SOURCE_UNAVAILABLE");
    expect(harness.getValuesSpy).not.toHaveBeenCalled();
  });
});

describe("Code.gs — estrutura e filtragem", () => {
  it("cabeçalho ausente: erro genérico sem vazar detalhes internos", () => {
    const badHeaders = HEADERS.filter((h) => h !== "status");
    const harness = createHarness({ rows: [badHeaders, row()] });
    const body = callApi(harness);
    expect(body.error?.code).toBe("EVENT_SOURCE_UNAVAILABLE");
    expect(JSON.stringify(body)).not.toContain("Cabeçalho");
  });

  it("publica só status=publicado; rascunho e cancelado ficam fora", () => {
    const harness = createHarness({
      rows: [
        HEADERS,
        row({ id: "pub" }),
        row({ id: "rasc", status: "rascunho" }),
        row({ id: "canc", status: "cancelado" }),
      ],
    });
    const body = callApi(harness);
    expect(body.events?.map((e) => e.id)).toEqual(["pub"]);
  });

  it("resposta pública não expõe campos internos (status, notas, contatos)", () => {
    const harness = createHarness({ rows: [HEADERS, row()] });
    const body = callApi(harness);
    const first = body.events?.[0] ?? {};
    expect(Object.keys(first).sort()).toEqual(
      [
        "date",
        "description",
        "endTime",
        "id",
        "modality",
        "participationUrl",
        "registrationUrl",
        "speaker",
        "speakerDescription",
        "startTime",
        "title",
        "topic",
      ].sort(),
    );
  });

  it("ordena por data e horário", () => {
    const harness = createHarness({
      rows: [
        HEADERS,
        row({
          id: "b",
          hora_inicio: spDate(2027, 1, 20, 21),
          hora_fim: spDate(2027, 1, 20, 22),
        }),
        row({
          id: "c",
          data: spDate(2027, 1, 21),
          hora_inicio: spDate(2027, 1, 21, 9),
          hora_fim: spDate(2027, 1, 21, 10),
        }),
        row({
          id: "a",
          hora_inicio: spDate(2027, 1, 20, 19),
          hora_fim: spDate(2027, 1, 20, 20),
        }),
      ],
    });
    const body = callApi(harness);
    expect(body.events?.map((e) => e.id)).toEqual(["a", "b", "c"]);
  });
});

describe("Code.gs — normalização de datas/horários (H1)", () => {
  it("aceita Date de planilha em data e horário", () => {
    const harness = createHarness({ rows: [HEADERS, row()] });
    const body = callApi(harness);
    expect(body.events?.[0]).toMatchObject({
      date: "2027-01-20",
      startTime: "19:00",
      endTime: "20:00",
    });
  });

  it("aceita texto ISO válido em data e horário", () => {
    const harness = createHarness({
      rows: [
        HEADERS,
        row({ data: "2027-01-20", hora_inicio: "19:00", hora_fim: "20:00:00" }),
      ],
    });
    const body = callApi(harness);
    expect(body.events).toHaveLength(1);
    expect(body.events?.[0]).toMatchObject({
      date: "2027-01-20",
      startTime: "19:00",
      endTime: "20:00",
    });
  });

  it("rejeita data textual brasileira, data impossível e horário inválido", () => {
    const harness = createHarness({
      rows: [
        HEADERS,
        row({ id: "br", data: "20/01/2027" }),
        row({ id: "impossivel", data: "2027-02-30" }),
        row({
          id: "horario",
          data: "2027-01-20",
          hora_inicio: "25:00",
          hora_fim: "26:00",
        }),
      ],
    });
    const body = callApi(harness);
    expect(body.events).toEqual([]);
  });

  it("rejeita fim igual ou anterior ao início", () => {
    const harness = createHarness({
      rows: [
        HEADERS,
        row({ id: "igual", hora_fim: spDate(2027, 1, 20, 19, 0) }),
        row({ id: "antes", hora_fim: spDate(2027, 1, 20, 18, 0) }),
      ],
    });
    const body = callApi(harness);
    expect(body.events).toEqual([]);
  });
});

describe("Code.gs — cache por intervalo", () => {
  it("segunda chamada no mesmo intervalo vem do cache (planilha lida uma vez)", () => {
    const harness = createHarness({ rows: [HEADERS, row()] });
    const first = callApi(harness);
    const second = callApi(harness);
    expect(first.events).toHaveLength(1);
    expect(second.events).toEqual(first.events);
    expect(harness.getValuesSpy).toHaveBeenCalledTimes(1);
  });

  it("falha do cache (get/put) não corrompe a resposta", () => {
    const harness = createHarness({
      rows: [HEADERS, row()],
      cacheThrows: true,
    });
    const body = callApi(harness);
    expect(body.events).toHaveLength(1);
    expect(body.events?.[0]?.id).toBe("evt-1");
  });

  it("intervalo inválido é rejeitado antes da leitura", () => {
    const harness = createHarness({ rows: [HEADERS, row()] });
    const body = callApi(harness, { from: "2027-01-31", to: "2027-01-01" });
    expect(body.error?.code).toBe("INVALID_RANGE");
    expect(harness.getValuesSpy).not.toHaveBeenCalled();
  });
});
