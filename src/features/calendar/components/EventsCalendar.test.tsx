import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { addDays, formatCivil, todayCivil } from "../lib/calendar-date";
import { EventsCalendar } from "./EventsCalendar";

const FUTURE = formatCivil(addDays(todayCivil(), 2));

const loadEventsMock = vi.hoisted(() => vi.fn());

vi.mock("../services/events-service", () => ({
  loadEvents: (...args: unknown[]) => loadEventsMock(...args),
}));

function fixtureEvents() {
  return [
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
    },
  ];
}

function mockLoad(events: unknown[], ok = true) {
  loadEventsMock.mockReset();
  loadEventsMock.mockImplementation(() =>
    ok
      ? { ok: true, data: { events, timeZone: "America/Sao_Paulo" } }
      : { ok: false, error: "invalid_response" },
  );
}

beforeEach(() => {
  mockLoad(fixtureEvents());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("EventsCalendar", () => {
  it("renderiza a grade de 30 dias com indicadores e seleciona um dia", async () => {
    render(<EventsCalendar />);

    const futureDay = await screen.findByRole("button", {
      // Nome acessível não tem zero à esquerda ("1 de janeiro").
      name: new RegExp(`${Number(FUTURE.split("-")[2])} de .*, 2 eventos`),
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
    render(<EventsCalendar />);

    const todayButton = await screen.findByRole("button", { name: /hoje/ });
    expect(todayButton).toHaveAttribute("aria-current", "date");
  });

  it("mostra estado vazio explícito quando não há eventos na janela", async () => {
    mockLoad([]);
    render(<EventsCalendar />);

    expect(
      await screen.findByText(/Ainda não há encontros publicados/),
    ).toBeInTheDocument();
  });

  it("mostra estado de erro com retry quando os dados são inválidos, sem quebrar a página", async () => {
    mockLoad([], false);
    render(<EventsCalendar />);

    expect(
      await screen.findByText(/Não foi possível atualizar a agenda agora/),
    ).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: /Tentar novamente/ }),
    );
    await waitFor(() =>
      expect(loadEventsMock.mock.calls.length).toBeGreaterThanOrEqual(2),
    );
  });

  it("hover no desktop pré-visualiza sem alterar a seleção fixa", async () => {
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
    const { container } = render(<EventsCalendar />);
    await screen.findByRole("button", { name: /2 eventos/ });
    expect((await axe(container)).violations).toEqual([]);
  });

  it("inscrição via WhatsApp: valida campos, abre wa.me codificado e não confirma a inscrição", async () => {
    const openMock = vi.fn();
    vi.stubGlobal("open", openMock);
    render(<EventsCalendar />);

    const futureDay = await screen.findByRole("button", { name: /2 eventos/ });
    await userEvent.click(futureDay);

    // Sem preencher: erros de validação, nenhum link aberto.
    await userEvent.click(
      screen.getAllByRole("button", {
        name: /Tenho interesse/,
      })[0] as HTMLElement,
    );
    expect(screen.getAllByRole("alert").length).toBeGreaterThan(0);
    expect(openMock).not.toHaveBeenCalled();

    await userEvent.type(
      screen.getAllByLabelText("Nome completo")[0] as HTMLElement,
      "Maria Silva",
    );
    await userEvent.type(
      screen.getAllByLabelText("E-mail")[0] as HTMLElement,
      "maria@exemplo.com",
    );
    await userEvent.click(
      screen.getAllByRole("button", {
        name: /Tenho interesse/,
      })[0] as HTMLElement,
    );

    expect(openMock).toHaveBeenCalledTimes(1);
    const url = String(openMock.mock.calls[0]?.[0] ?? "");
    expect(url).toContain("https://wa.me/5511952729634?text=");
    expect(decodeURIComponent(url.split("?text=")[1] ?? "")).toContain(
      "evento Encontro de teste",
    );
    // Nunca afirma confirmação:
    expect(document.body.textContent).not.toMatch(/inscriç[aã]o confirmada/i);
  });
});
