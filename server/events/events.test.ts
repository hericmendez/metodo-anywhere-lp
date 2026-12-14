import { describe, expect, it, vi } from "vitest";

import { EventsService } from "./events-service";
import { handleEventsRequest } from "./http-handler";

const FROM = "2027-01-15";
const TO = "2027-02-13"; // 30 dias inclusivos

const validPayload = {
  events: [
    {
      id: "evt-1",
      date: "2027-01-20",
      startTime: "19:00",
      endTime: "20:00",
      title: "Encontro semanal",
      topic: "Currículo",
      description: null,
      speaker: "Thaíssa Ribeiro",
      speakerDescription: null,
      modality: "online",
      participationUrl: null,
      registrationUrl: null,
    },
  ],
  updatedAt: "2027-01-15T12:00:00-03:00",
  timeZone: "America/Sao_Paulo",
  range: { from: FROM, to: TO },
};

function serviceWithFetch(fetchImpl: unknown) {
  return new EventsService(
    {
      appsScriptUrl: "https://script.example.test/exec",
      sharedSecret: "segredo-de-teste",
    },
    fetchImpl as typeof fetch,
  );
}

function okFetch(payload: unknown) {
  return vi.fn(async () => ({
    ok: true,
    status: 200,
    json: async () => payload,
  }));
}

describe("EventsService", () => {
  it("busca e valida eventos do Apps Script com segredo na query server-side", async () => {
    const fetchImpl = okFetch(validPayload);
    const service = serviceWithFetch(fetchImpl);

    const result = await service.fetchEvents(FROM, TO);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.response.events).toHaveLength(1);
      expect(result.response.range).toEqual({ from: FROM, to: TO });
    }
    const calledUrl = String((fetchImpl.mock.calls[0] as unknown[])[0]);
    expect(calledUrl).toContain(`from=${FROM}`);
    expect(calledUrl).toContain(`to=${TO}`);
    expect(calledUrl).toContain("key=segredo-de-teste");
  });

  it("usa cache por intervalo e não chama o Apps Script de novo dentro do TTL", async () => {
    const fetchImpl = okFetch(validPayload);
    const service = serviceWithFetch(fetchImpl);

    await service.fetchEvents(FROM, TO);
    await service.fetchEvents(FROM, TO);

    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("trata falha de comunicação como indisponível (sem dados fictícios)", async () => {
    const service = serviceWithFetch(
      vi.fn(async () => {
        throw new Error("network down");
      }),
    );
    const result = await service.fetchEvents(FROM, TO);
    expect(result).toEqual({
      ok: false,
      errorCode: "EVENT_SOURCE_UNAVAILABLE",
    });
  });

  it("trata resposta inválida do Apps Script como resposta inválida", async () => {
    const service = serviceWithFetch(okFetch({ ola: "mundo" }));
    const result = await service.fetchEvents(FROM, TO);
    expect(result).toEqual({
      ok: false,
      errorCode: "EVENT_SOURCE_INVALID_RESPONSE",
    });
  });

  it("trata corpo de erro do Apps Script como indisponível", async () => {
    const service = serviceWithFetch(
      okFetch({
        error: { code: "EVENT_SOURCE_UNAVAILABLE", message: "Não autorizado." },
      }),
    );
    const result = await service.fetchEvents(FROM, TO);
    expect(result).toEqual({
      ok: false,
      errorCode: "EVENT_SOURCE_UNAVAILABLE",
    });
  });

  it("M4: descarta eventos fora do intervalo devolvidos pelo upstream", async () => {
    const withOutside = {
      ...validPayload,
      events: [
        { ...validPayload.events[0], id: "antes", date: "2027-01-14" },
        { ...validPayload.events[0], id: "dentro-inicio", date: FROM },
        { ...validPayload.events[0], id: "dentro-fim", date: TO },
        { ...validPayload.events[0], id: "depois", date: "2027-02-14" },
      ],
    };
    const service = serviceWithFetch(okFetch(withOutside));
    const result = await service.fetchEvents(FROM, TO);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.response.events.map((e) => e.id)).toEqual([
        "dentro-inicio",
        "dentro-fim",
      ]);
    }
  });

  it("sem configuração (env ausente) retorna indisponível sem chamar rede", async () => {
    const fetchImpl = okFetch(validPayload);
    const service = new EventsService(
      { appsScriptUrl: "", sharedSecret: "" },
      fetchImpl as unknown as typeof fetch,
    );
    const result = await service.fetchEvents(FROM, TO);
    expect(result.ok).toBe(false);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("remove eventos/campos fora do contrato público", async () => {
    const polluted = {
      ...validPayload,
      events: [
        {
          ...validPayload.events[0],
          status: "publicado",
          emailInterno: "ninguem@example.test",
        },
      ],
    };
    const service = serviceWithFetch(okFetch(polluted));
    const result = await service.fetchEvents(FROM, TO);
    expect(result.ok).toBe(true);
    if (result.ok) {
      const first = result.response.events[0] as unknown as Record<
        string,
        unknown
      >;
      expect(first.status).toBeUndefined();
      expect(first.emailInterno).toBeUndefined();
    }
  });
});

describe("handleEventsRequest", () => {
  const configured = () => serviceWithFetch(okFetch(validPayload));

  it("responde 200 com o contrato público para intervalo de 30 dias", async () => {
    const result = await handleEventsRequest(
      { from: FROM, to: TO },
      configured(),
    );
    expect(result.status).toBe(200);
    expect(result.headers["cache-control"]).toContain("s-maxage=300");
    const body = result.body as typeof validPayload;
    expect(body.events).toHaveLength(1);
    expect(body.timeZone).toBe("America/Sao_Paulo");
  });

  it("responde sucesso com lista vazia quando não há eventos", async () => {
    const emptyService = serviceWithFetch(
      okFetch({ ...validPayload, events: [] }),
    );
    const result = await handleEventsRequest(
      { from: FROM, to: TO },
      emptyService,
    );
    expect(result.status).toBe(200);
    expect((result.body as typeof validPayload).events).toEqual([]);
  });

  it.each([
    [{}, "sem parâmetros"],
    [{ from: FROM }, "sem to"],
    [{ from: "15/01/2027", to: TO }, "formato regional"],
    [{ from: TO, to: FROM }, "from depois de to"],
    [{ from: "2027-02-30", to: "2027-03-05" }, "data inexistente"],
    [{ from: "2027-01-01", to: "2027-03-01" }, "intervalo maior que o máximo"],
  ])("rejeita %s com 400 INVALID_RANGE", async (query, _label) => {
    const result = await handleEventsRequest(query, configured());
    expect(result.status).toBe(400);
    expect((result.body as { error: { code: string } }).error.code).toBe(
      "INVALID_RANGE",
    );
  });

  it("traduz indisponibilidade em 502 controlado, sem vazar detalhes", async () => {
    const downService = serviceWithFetch(
      vi.fn(async () => {
        throw new Error("segredo interno que nunca deve aparecer");
      }),
    );
    const result = await handleEventsRequest(
      { from: FROM, to: TO },
      downService,
    );
    expect(result.status).toBe(502);
    expect(JSON.stringify(result.body)).not.toContain("segredo interno");
  });

  it("traduz resposta inválida em 502 EVENT_SOURCE_INVALID_RESPONSE", async () => {
    const badService = serviceWithFetch(okFetch({ quebrado: true }));
    const result = await handleEventsRequest(
      { from: FROM, to: TO },
      badService,
    );
    expect(result.status).toBe(502);
    expect((result.body as { error: { code: string } }).error.code).toBe(
      "EVENT_SOURCE_INVALID_RESPONSE",
    );
  });
});
