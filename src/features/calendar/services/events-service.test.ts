import { describe, expect, it } from "vitest";

import { loadEvents, parseEventsPayload } from "./events-service";

function payload(events: unknown[]) {
  return { timeZone: "America/Sao_Paulo", events };
}

function event(overrides: Record<string, unknown> = {}) {
  return {
    id: "evt-1",
    date: "2027-01-15",
    startTime: "19:00",
    endTime: "20:00",
    title: "Encontro de teste",
    topic: "Carreira",
    description: null,
    speaker: "Thaíssa Ribeiro",
    speakerDescription: null,
    modality: "online",
    participationUrl: null,
    ...overrides,
  };
}

describe("parseEventsPayload — JSON local validado com Zod", () => {
  it("aceita payload válido e filtra pela janela civil inclusiva", () => {
    const result = parseEventsPayload(
      payload([
        event({ id: "antes", date: "2027-01-14" }),
        event({ id: "dentro", date: "2027-01-15" }),
        event({ id: "depois", date: "2027-02-14" }),
      ]),
      "2027-01-15",
      "2027-02-13",
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.events.map((e) => e.id)).toEqual(["dentro"]);
      expect(result.data.timeZone).toBe("America/Sao_Paulo");
    }
  });

  it("ordena por data e horário", () => {
    const result = parseEventsPayload(
      payload([
        event({ id: "b", startTime: "21:00" }),
        event({ id: "a", startTime: "19:00" }),
      ]),
      "2027-01-01",
      "2027-01-31",
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.events.map((e) => e.id)).toEqual(["a", "b"]);
    }
  });

  it("rejeita payload inválido (data inexistente, fuso errado, formato)", () => {
    expect(
      parseEventsPayload(
        payload([event({ date: "2027-02-30" })]),
        "2027-01-01",
        "2027-01-31",
      ).ok,
    ).toBe(false);
    expect(
      parseEventsPayload(
        { timeZone: "UTC", events: [] },
        "2027-01-01",
        "2027-01-31",
      ).ok,
    ).toBe(false);
    expect(parseEventsPayload(null, "2027-01-01", "2027-01-31").ok).toBe(false);
    expect(
      parseEventsPayload(
        payload([event({ startTime: "25:00" })]),
        "2027-01-01",
        "2027-01-31",
      ).ok,
    ).toBe(false);
  });
});

describe("loadEvents — arquivo versionado", () => {
  it("carrega src/data/events.json válido para a janela de lançamento", () => {
    const result = loadEvents("2027-01-01", "2027-01-30");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.events.length).toBeGreaterThan(0);
      for (const e of result.data.events) {
        expect(e.date >= "2027-01-01" && e.date <= "2027-01-30").toBe(true);
      }
    }
  });
});
