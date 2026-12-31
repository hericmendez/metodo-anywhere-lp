import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { Header } from "@/components/layout/Header";
import { LandingPage } from "./LandingPage";

function renderLanding() {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Header />
      <main>
        <LandingPage />
      </main>
    </MemoryRouter>,
  );
}

describe("Landing page", () => {
  it("apresenta todas as seções principais na ordem narrativa", () => {
    renderLanding();

    const headings = [
      "Quem vive o home office de verdade",
      "Home office não é bicho de sete cabeças",
      "Tudo o que você precisa, em um único lugar.",
      "Os 5 passos até a sua primeira vaga",
      "Sua segurança vem primeiro",
      "Claro desde o primeiro dia",
      "Você não precisa descobrir tudo sozinho.",
    ];

    for (const name of headings) {
      expect(screen.getByRole("heading", { name })).toBeInTheDocument();
    }
  });

  it("apresenta os quatro pilares e os cinco passos documentados", () => {
    renderLanding();

    for (const pillar of [
      "Vagas remotas todos os dias",
      "Contatos de recrutadores",
      "Encontros ao vivo toda semana",
      "Conteúdo e conexões",
    ]) {
      expect(screen.getByRole("heading", { name: pillar })).toBeInTheDocument();
    }

    for (const step of [
      "Entender o mercado",
      "Preparar currículo e LinkedIn",
      "Saber onde procurar",
      "Chegar até o recrutador",
      "Mandar bem na entrevista",
    ]) {
      // O nome acessível inclui o span sr-only "Passo N:", proposital para leitores de tela.
      expect(
        screen.getByRole("heading", { name: new RegExp(step) }),
      ).toBeInTheDocument();
    }
  });

  it("não inventa números nem promessas de resultado", () => {
    renderLanding();
    const text = document.body.textContent ?? "";
    expect(text).not.toMatch(/\d+\s*(membros|participantes|vagas por dia)/i);
    expect(text).not.toMatch(/garanta sua vaga|vaga garantida/i);
    // A transparência deve estar explícita:
    expect(text).toMatch(/sem promessa de emprego/i);
    expect(text).toMatch(/não precisa contratar nada/i);
  });

  it("aponta os CTAs da comunidade para VITE_COMMUNITY_URL quando configurada", async () => {
    const { communityUrl } = await import("@/config/env");
    renderLanding();

    const links = screen.queryAllByRole("link", {
      name: /Entrar.*comunidade/i,
    });

    if (communityUrl !== null) {
      expect(links.length).toBeGreaterThanOrEqual(2);
      for (const link of links) {
        expect(link).toHaveAttribute("href", communityUrl);
      }
      // Nenhum wa.me direto na landing: o canal público é o convite.
      expect(document.querySelector('a[href*="wa.me"]')).toBeNull();
    } else {
      const ctas = screen.getAllByRole("button", {
        name: /Entrar gratuitamente na comunidade/,
      });
      expect(ctas.length).toBeGreaterThanOrEqual(2);
      for (const cta of ctas) {
        expect(cta).toBeDisabled();
      }
      expect(document.querySelector('a[href*="wa.me"]')).toBeNull();
      expect(document.querySelector('a[href*="chat.whatsapp.com"]')).toBeNull();
    }
  });

  it("abre e fecha o menu mobile com aria-expanded", async () => {
    renderLanding();

    const toggle = screen.getByRole("button", { name: "Abrir menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    await userEvent.click(toggle);

    const closeToggle = screen.getByRole("button", { name: "Fechar menu" });
    expect(closeToggle).toHaveAttribute("aria-expanded", "true");
    const mobileNav = document.getElementById("menu-mobile");
    expect(mobileNav).not.toBeNull();
    expect(
      within(mobileNav as HTMLElement).getByRole("link", { name: "Método" }),
    ).toHaveAttribute("href", "#metodo");

    await userEvent.click(
      within(mobileNav as HTMLElement).getByRole("link", { name: "Método" }),
    );
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("não tem violações de acessibilidade automatizada", async () => {
    const { container } = renderLanding();
    expect((await axe(container)).violations).toEqual([]);
  });
});
