import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import { Button } from "./Button";

describe("Button", () => {
  it("renderiza um botão nativo com tipo button por padrão e dispara clique", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Continuar</Button>);

    const button = screen.getByRole("button", { name: "Continuar" });
    expect(button).toHaveAttribute("type", "button");

    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("respeita o estado desabilitado", () => {
    render(<Button disabled>Indisponível</Button>);
    expect(screen.getByRole("button", { name: "Indisponível" })).toBeDisabled();
  });

  it("renderiza um link quando `to` é informado", () => {
    render(
      <MemoryRouter>
        <Button to="/seja-parceiro">Quero ser parceiro</Button>
      </MemoryRouter>,
    );
    expect(
      screen.getByRole("link", { name: "Quero ser parceiro" }),
    ).toHaveAttribute("href", "/seja-parceiro");
  });
});
