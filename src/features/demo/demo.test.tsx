import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";

import { BlogListPage } from "@/features/blog/BlogPages";
import { DemoAdminPage } from "@/features/demo-admin/DemoAdminPage";
import { JobsListPage } from "@/features/jobs/JobsPages";
import i18n, { LANGUAGE_STORAGE_KEY } from "@/i18n";
import { LanguagePreferenceProvider } from "@/i18n/LanguagePreference";

function renderPage(ui: React.ReactElement) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

afterEach(async () => {
  localStorage.clear();
  await i18n.changeLanguage("masculina");
});

describe("demo — blog (dados fictícios)", () => {
  it("lista artigos publicados e filtra por categoria", async () => {
    const user = userEvent.setup();
    renderPage(<BlogListPage />);

    expect(
      screen.getByText(/Demonstração: textos fictícios/),
    ).toBeInTheDocument();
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

describe("demo — vagas (dados fictícios)", () => {
  it("identifica empresas fictícias e filtra por área", async () => {
    const user = userEvent.setup();
    renderPage(<JobsListPage />);

    expect(screen.getAllByText(/fictícias/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Aberta").length).toBeGreaterThan(0);

    await user.selectOptions(
      screen.getByLabelText("Área de atuação"),
      "Vendas",
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "1 oportunidade encontrada",
    );
    expect(screen.getByText("Expirada")).toBeInTheDocument();
  });
});

describe("demo — dashboard administrativo", () => {
  it("mostra a visão geral e navega para Parceiros", async () => {
    const user = userEvent.setup();
    renderPage(<DemoAdminPage />);

    expect(
      screen.getByText(/Área administrativa · demonstração/),
    ).toBeInTheDocument();
    expect(screen.getByText("Visualizações (30 dias)")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Parceiros" }));

    expect(
      screen.getByText(/Status abaixo são uma proposta visual/),
    ).toBeInTheDocument();
    expect(
      screen.getAllByLabelText(/Situação da avaliação \(demo\)/).length,
    ).toBeGreaterThan(0);
  });
});

describe("demo — personalização de linguagem (i18next)", () => {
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
