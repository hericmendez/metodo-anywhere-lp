import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { BlogListPage } from "@/features/blog/BlogPages";
import { DemoAdminPage } from "@/features/demo-admin/DemoAdminPage";
import { JobsListPage } from "@/features/jobs/JobsPages";
import { AgendaHighlights } from "@/features/calendar/components/AgendaHighlights";
import { toAgendaCards } from "@/features/calendar/lib/agenda-cards";
import i18n, { LANGUAGE_STORAGE_KEY } from "@/i18n";
import { LanguagePreferenceProvider } from "@/i18n/LanguagePreference";

const loadEventsMock = vi.hoisted(() => vi.fn());

vi.mock("@/features/calendar/services/events-service", () => ({
  loadEvents: (...args: unknown[]) => loadEventsMock(...args),
}));

function relativeEvents() {
  const iso = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  };
  return [0, 2, 5, 9].map((days, index) => ({
    id: `evt-test-${index}`,
    date: iso(days),
    startTime: "19:00",
    endTime: "20:00",
    title: `Encontro de teste ${index + 1}`,
    topic: "Carreira",
    description: "Descrição do encontro de teste.",
    speaker: "Thaíssa Ribeiro",
    speakerDescription: null,
    modality: "online",
    participationUrl: null,
  }));
}

function renderPage(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

afterEach(async () => {
  localStorage.clear();
  await i18n.changeLanguage("masculina");
});

describe("blog de dicas (conteúdo estático)", () => {
  it("lista artigos publicados e filtra por categoria, sem aviso de demonstração", async () => {
    const user = userEvent.setup();
    renderPage(<BlogListPage />);

    expect(screen.queryByText(/Demonstração/)).toBeNull();
    expect(
      screen.getByRole("link", { name: /sinais para desconfiar/i }),
    ).toBeInTheDocument();

    await user.selectOptions(
      screen.getByLabelText("Categoria"),
      "Produtividade",
    );

    expect(
      screen.getByRole("link", {
        name: /Rotina em casa sem cair nas distrações/,
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /sinais para desconfiar/i }),
    ).not.toBeInTheDocument();
  });
});

describe("portal de vagas (conteúdo estático)", () => {
  it("lista oportunidades publicadas e filtra por área, sem aviso de demonstração", async () => {
    const user = userEvent.setup();
    renderPage(<JobsListPage />);

    expect(screen.queryByText(/Demonstração/)).toBeNull();
    expect(screen.getAllByText("Aberta").length).toBeGreaterThan(0);
    expect(screen.getByRole("status")).toHaveTextContent(
      "oportunidade encontrada",
    );

    await user.selectOptions(
      screen.getByLabelText("Área de atuação"),
      "Atendimento",
    );
    expect(screen.getByRole("status")).toHaveTextContent(
      "1 oportunidade encontrada",
    );
  });
});

describe("painel administrativo (inalterado)", () => {
  it("exibe o login mockado, rejeita credenciais erradas e aceita admin/admin", async () => {
    const user = userEvent.setup();
    renderPage(<DemoAdminPage />);

    // Sem sessão: só a tela de login, sem o painel.
    expect(screen.getByLabelText("Usuário")).toBeInTheDocument();
    expect(
      screen.queryByText("Visualizações (30 dias)"),
    ).not.toBeInTheDocument();

    await user.type(screen.getByLabelText("Usuário"), "admin");
    await user.type(screen.getByLabelText("Senha"), "errada");
    await user.click(
      screen.getByRole("button", { name: /Entrar na demonstração/ }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent(/incorretos/i);

    await user.clear(screen.getByLabelText("Senha"));
    await user.type(screen.getByLabelText("Senha"), "admin");
    await user.click(
      screen.getByRole("button", { name: /Entrar na demonstração/ }),
    );

    expect(
      screen.getByText(/Área administrativa · demonstração/),
    ).toBeInTheDocument();
    expect(
      localStorage.getItem("metodo-anywhere:demo-admin-session"),
    ).toBeTruthy();
    // A senha nunca é persistida.
    expect(
      localStorage.getItem("metodo-anywhere:demo-admin-session"),
    ).not.toContain("admin");
  });

  it("mostra a visão geral, navega para Parceiros e faz logout", async () => {
    const user = userEvent.setup();
    localStorage.setItem("metodo-anywhere:demo-admin-session", "demo-session");
    renderPage(<DemoAdminPage />);

    expect(screen.getByText("Visualizações (30 dias)")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Parceiros" }));

    expect(
      screen.getByText(/Status abaixo são uma proposta visual/),
    ).toBeInTheDocument();
    expect(
      screen.getAllByLabelText(/Situação da avaliação \(demo\)/).length,
    ).toBeGreaterThan(0);

    await user.click(
      screen.getByRole("button", { name: /Sair da demonstração/ }),
    );
    expect(screen.getByLabelText("Usuário")).toBeInTheDocument();
    expect(
      localStorage.getItem("metodo-anywhere:demo-admin-session"),
    ).toBeNull();
  });
});

describe("personalização de linguagem (i18next)", () => {
  it("troca os textos flexionados entre masculina, feminina e neutra", async () => {
    await i18n.changeLanguage("masculina");
    expect(i18n.t("fechamentoTitulo")).toContain("sozinho");

    await i18n.changeLanguage("feminina");
    expect(i18n.t("fechamentoTitulo")).toContain("sozinha");
    expect(i18n.t("transparenciaPromessa")).toContain("preparada");

    await i18n.changeLanguage("neutra");
    expect(i18n.t("fechamentoTitulo")).toContain("por conta própria");
    expect(i18n.t("transparenciaPromessa")).not.toContain("preparado");
  });

  it("pede a escolha no primeiro acesso e persiste no localStorage", async () => {
    const user = userEvent.setup();
    renderPage(
      <LanguagePreferenceProvider>
        <p>Conteúdo</p>
      </LanguagePreferenceProvider>,
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    // Antes da escolha, o conteúdo não é presumido/renderizado.
    expect(screen.queryByText("Conteúdo")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Feminina" }));

    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe("feminina");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Conteúdo")).toBeInTheDocument();
  });
});

describe("Agenda da landing (JSON local)", () => {
  it("cards limitam a 3 eventos em ordem cronológica", () => {
    const cards = toAgendaCards(relativeEvents() as never);
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.length).toBeLessThanOrEqual(3);
    const keys = cards.map((card) => `${card.date}T${card.startTime}`);
    expect(keys).toEqual([...keys].sort());
  });

  it("exibe os próximos eventos do JSON local, sem aviso de demonstração", async () => {
    loadEventsMock.mockReset();
    loadEventsMock.mockImplementation(() => ({
      ok: true,
      data: { events: relativeEvents(), timeZone: "America/Sao_Paulo" },
    }));
    renderPage(<AgendaHighlights />);

    await waitFor(() =>
      expect(screen.queryByText(/eventos demonstrativos/i)).toBeNull(),
    );
    const list = await screen.findByRole("list", { name: "Próximos eventos" });
    expect(list.children.length).toBeLessThanOrEqual(3);
    expect(
      screen.getByRole("link", { name: /Ver todos os eventos/ }),
    ).toHaveAttribute("href", "/eventos");
  });
});
