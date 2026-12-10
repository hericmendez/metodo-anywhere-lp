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
  it("renderiza a página inicial na raiz", async () => {
    const { container } = renderAt("/");
    expect(
      screen.getByRole("heading", { name: "Método Anywhere" }),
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

  it("expõe navegação entre as duas rotas no cabeçalho", () => {
    renderAt("/");
    expect(screen.getByRole("link", { name: "Início" })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: "Seja parceiro" })).toHaveAttribute(
      "href",
      "/seja-parceiro",
    );
  });
});
