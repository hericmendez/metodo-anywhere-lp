import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { afterEach, describe, expect, it, vi } from "vitest";

import { addDays, formatCivil, todayCivil } from "../lib/calendar-date";
import { EventsCalendar } from "./EventsCalendar";

const FUTURE = formatCivil(addDays(todayCivil(), 2));
const FUTURE_2 = formatCivil(addDays(todayCivil(), 3));

function eventPayload() {
  return {
    events: [
      {
        id: "evt-future",
        date: FUTURE,
        startTime: "19:00",
        endTime: "20:00",
        title: "Encontro de teste",
        topic: "Currículo",
        description: "Descrição pública do encontro de teste.",
        speaker: "Thaíssa Ribeiro",
        speakerDescription: null,
        modality: "online",
        participationUrl: null,
        registrationUrl: null,
      },
      {
        id: "evt-future-2",
        date: FUTURE,
        startTime: "21:00",
        endTime: "22:00",
        title: "Segundo encontro do dia",
        topic: "Entrevista",
        description: null,
        speaker: "Convidada de teste",
        speakerDescription: null,
        modality: "presencial",
        participationUrl: null,
        registrationUrl: null,
      },
    ],
    updatedAt: new Date().toISOString(),
    timeZone: "America/Sao_Paulo",
    range: { from: formatCivil(todayCivil()), to: FUTURE_2 },
  };
}

function mockFetchJson(payload: unknown, ok = true) {
  return vi.fn(async () => ({
    ok,
    status: ok ? 200 : 502,
    json: async () => payload,
  }));
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("EventsCalendar", () => {
  it("renderiza a grade de 30 dias com indicadores e seleciona um dia", async () => {
    vi.stubGlobal("fetch", mockFetchJson(eventPayload()));
    render(<EventsCalendar />);

    expect(screen.getByRole("status")).toBeInTheDocument();

    const futureDay = await screen.findByRole("button", {
      name: new RegExp(`${FUTURE.split("-")[2]} de .*, 2 eventos`),
    });
    expect(futureDay).toHaveAttribute("aria-pressed", "false");

    await userEvent.click(futureDay);

    expect(futureDay).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("heading", { name: "Encontro de teste" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Segundo encontro do dia" }),
    ).toBeInTheDocument();
    // Ordem cronológica no painel:
    const panelText = document.body.textContent ?? "";
    expect(panelText.indexOf("Encontro de teste")).toBeLessThan(
      panelText.indexOf("Segundo encontro do dia"),
    );
  });

  it("identifica o dia de hoje acessivelmente", async () => {
    vi.stubGlobal("fetch", mockFetchJson(eventPayload()));
    render(<EventsCalendar />);

    const todayButton = await screen.findByRole("button", { name: /hoje/ });
    expect(todayButton).toHaveAttribute("aria-current", "date");
  });

  it("mostra estado vazio explícito quando não há eventos na janela", async () => {
    vi.stubGlobal("fetch", mockFetchJson({ ...eventPayload(), events: [] }));
    render(<EventsCalendar />);

    expect(
      await screen.findByText(/Ainda não há encontros publicados/),
    ).toBeInTheDocument();
  });

  it("mostra estado de erro com retry quando a API falha, sem quebrar a página", async () => {
    const fetchMock = mockFetchJson(
      { error: { code: "EVENT_SOURCE_UNAVAILABLE", message: "x" } },
      false,
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<EventsCalendar />);

    expect(
      await screen.findByText(/Não foi possível atualizar a agenda agora/),
    ).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: /Tentar novamente/ }),
    );
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it("hover no desktop pré-visualiza sem alterar a seleção fixa", async () => {
    vi.stubGlobal("fetch", mockFetchJson(eventPayload()));
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockReturnValue({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
    );
    render(<EventsCalendar />);

    const futureDay = await screen.findByRole("button", { name: /2 eventos/ });
    const todayButton = screen.getByRole("button", { name: /hoje/ });
    expect(todayButton).toHaveAttribute("aria-pressed", "true");

    await userEvent.hover(futureDay);

    // Painel pré-visualiza o dia futuro…
    expect(screen.getByText(/Pré-visualizando/)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Encontro de teste" }),
    ).toBeInTheDocument();
    // …mas a seleção fixa continua sendo hoje.
    expect(todayButton).toHaveAttribute("aria-pressed", "true");
    expect(futureDay).toHaveAttribute("aria-pressed", "false");

    await userEvent.unhover(futureDay);
    expect(screen.queryByText(/Pré-visualizando/)).toBeNull();
  });

  it("não tem violações de acessibilidade com eventos carregados", async () => {
    vi.stubGlobal("fetch", mockFetchJson(eventPayload()));
    const { container } = render(<EventsCalendar />);
    await screen.findByRole("button", { name: /2 eventos/ });
    expect((await axe(container)).violations).toEqual([]);
  });
});
