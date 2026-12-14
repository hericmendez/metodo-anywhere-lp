import { render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import { AppRoutes } from "./routes";
import { Header } from "@/components/layout/Header";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Header />
      <main>
        <AppRoutes />
      </main>
    </MemoryRouter>,
  );
}

describe("Rotas", () => {
  it("renderiza a landing page na raiz com um único H1", async () => {
    const { container } = renderAt("/");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /O caminho até o seu home office/,
      }),
    ).toBeInTheDocument();
    expect((await axe(container)).violations).toEqual([]);
  });

  it("renderiza o placeholder do Wizard em /seja-parceiro", async () => {
    const { container } = renderAt("/seja-parceiro");
    expect(
      screen.getByRole("heading", { name: "Seja parceiro" }),
    ).toBeInTheDocument();
    expect((await axe(container)).violations).toEqual([]);
  });

  it("expõe navegação por âncoras e para /seja-parceiro no cabeçalho", () => {
    renderAt("/");
    expect(screen.getByRole("link", { name: "Sobre" })).toHaveAttribute(
      "href",
      "#sobre",
    );
    expect(screen.getByRole("link", { name: "Comunidade" })).toHaveAttribute(
      "href",
      "#comunidade",
    );
    expect(screen.getByRole("link", { name: "Método" })).toHaveAttribute(
      "href",
      "#metodo",
    );
    expect(screen.getByRole("link", { name: "Segurança" })).toHaveAttribute(
      "href",
      "#seguranca",
    );
    expect(screen.getByRole("link", { name: "Seja parceiro" })).toHaveAttribute(
      "href",
      "/seja-parceiro",
    );
  });
});
