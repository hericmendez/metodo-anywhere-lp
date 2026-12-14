import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PartnerWizardPage } from "./PartnerWizardPage";

const envState = vi.hoisted(() => ({ configured: false }));

vi.mock("@/config/env", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/config/env")>();
  return {
    ...original,
    get whatsappPhone() {
      return envState.configured
        ? { status: "configured" as const, phoneDigits: "5511912345678" }
        : { status: "missing" as const };
    },
    buildWhatsAppUrl: (message?: string) => {
      if (!envState.configured) return null;
      const url = new URL("https://wa.me/5511912345678");
      if (message) url.searchParams.set("text", message);
      return url.toString();
    },
  };
});

const PRESENTATION =
  "Psicóloga com dez anos de experiência em desenvolvimento de carreiras e trabalho remoto para empresas internacionais.";

function renderWizard() {
  return render(
    <MemoryRouter initialEntries={["/seja-parceiro"]}>
      <PartnerWizardPage />
    </MemoryRouter>,
  );
}

async function fillStep1() {
  await userEvent.type(
    screen.getByLabelText(/Nome completo/),
    "Maria José Álvares",
  );
  await userEvent.type(screen.getByLabelText(/Profissão \/ área/), "Psicóloga");
  await userEvent.type(
    screen.getByLabelText(/Especialidade/),
    "Carreiras remotas",
  );
}

async function fillStep2() {
  await userEvent.type(screen.getByLabelText(/^WhatsApp/), "(11) 91234-5678");
  await userEvent.type(screen.getByLabelText(/^E-mail/), "maria@example.test");
  await userEvent.type(
    screen.getByLabelText(/Links profissionais/),
    "https://linkedin.example.test/maria",
  );
}

async function fillStep3() {
  await userEvent.type(
    screen.getByLabelText(/Temas que você gostaria de ensinar/),
    "Currículo para vagas remotas",
  );
  await userEvent.type(
    screen.getByLabelText(/Apresentação profissional/),
    PRESENTATION,
  );
}

async function fillStep4() {
  await userEvent.click(screen.getByLabelText(/Quero conversar antes/));
  await userEvent.type(
    screen.getByLabelText(/Frequência desejada/),
    "1 vez por semana",
  );
  await userEvent.click(screen.getByLabelText("Segunda", { exact: false }));
  await userEvent.click(screen.getByLabelText("Noite", { exact: false }));
  await userEvent.click(screen.getByLabelText("Online"));
}

async function advanceToReview() {
  await fillStep1();
  await userEvent.click(screen.getByRole("button", { name: /Continuar/ }));
  await fillStep2();
  await userEvent.click(screen.getByRole("button", { name: /Continuar/ }));
  await fillStep3();
  await userEvent.click(screen.getByRole("button", { name: /Continuar/ }));
  await fillStep4();
  await userEvent.click(screen.getByRole("button", { name: /Continuar/ }));
}

afterEach(() => {
  envState.configured = false;
  vi.unstubAllGlobals();
});

describe("PartnerWizardPage", () => {
  it("renderiza a etapa 1 com progresso e bloqueia continuar sem campos obrigatórios", async () => {
    renderWizard();
    expect(screen.getByText(/Etapa 1 de 5/)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Seja parceiro" }),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Continuar/ }));

    expect(screen.getAllByRole("alert")).toHaveLength(3);
    expect(screen.getByText(/Etapa 1 de 5/)).toBeInTheDocument();
  });

  it("preserva os valores ao voltar e permite editar a partir da revisão", async () => {
    renderWizard();
    await fillStep1();
    await userEvent.click(screen.getByRole("button", { name: /Continuar/ }));
    await userEvent.click(screen.getByRole("button", { name: /Voltar/ }));

    expect(screen.getByLabelText(/Nome completo/)).toHaveValue(
      "Maria José Álvares",
    );
  });

  it("fluxo completo: revisão sem envio automático, consentimento obrigatório e link Click to Chat", async () => {
    envState.configured = true;
    renderWizard();
    await advanceToReview();

    expect(screen.getByText(/Etapa 5 de 5/)).toBeInTheDocument();
    expect(screen.getByText("Maria José Álvares")).toBeInTheDocument();
    expect(
      screen.getByText("Currículo para vagas remotas"),
    ).toBeInTheDocument();

    // Sem consentimento: "Enviar" é um botão que valida e exibe os erros
    // (o link Click to Chat só é gerado depois do consentimento).
    const sendButton = screen.getByRole("button", {
      name: /Enviar pelo WhatsApp/,
    });
    await userEvent.click(sendButton);
    expect(screen.getAllByRole("alert").length).toBeGreaterThanOrEqual(2);
    expect(sendButton).toHaveAttribute("aria-disabled", "true");

    // Editar a partir da revisão volta à etapa correspondente preservando dados.
    const editButtons = screen.getAllByRole("button", { name: "Editar" });
    await userEvent.click(editButtons[0] as HTMLElement);
    expect(screen.getByLabelText(/Nome completo/)).toHaveValue(
      "Maria José Álvares",
    );
    await userEvent.click(screen.getByRole("button", { name: /Continuar/ }));
    expect(screen.getByLabelText(/^WhatsApp/)).toHaveValue("(11) 91234-5678");
    await userEvent.click(screen.getByRole("button", { name: /Continuar/ }));
    expect(screen.getByLabelText(/Apresentação profissional/)).toHaveValue(
      PRESENTATION,
    );
    await userEvent.click(screen.getByRole("button", { name: /Continuar/ }));
    await userEvent.click(screen.getByRole("button", { name: /Continuar/ }));

    // Consentimentos explícitos (não pré-marcados).
    await userEvent.click(screen.getByLabelText(/Autorizo compartilhar/));
    await userEvent.click(screen.getByLabelText(/Li e compreendo as regras/));

    const sendLink = screen.getByRole("link", {
      name: /Enviar pelo WhatsApp/,
    });
    const href = sendLink.getAttribute("href") ?? "";
    expect(href).toContain("https://wa.me/5511912345678?text=");
    const text =
      new URLSearchParams(href.split("?")[1] ?? "").get("text") ?? "";
    expect(text).toContain("Maria José Álvares");
    expect(text).toContain("Interesse: Quero conversar antes");
    expect(sendLink).toHaveAttribute("target", "_blank");
    expect(sendLink).toHaveAttribute(
      "rel",
      expect.stringContaining("noopener"),
    );
  });

  it("sem número configurado: nenhum link wa.me é gerado e o canal é informado como indisponível", async () => {
    envState.configured = false;
    renderWizard();
    await advanceToReview();

    await userEvent.click(screen.getByLabelText(/Autorizo compartilhar/));
    await userEvent.click(screen.getByLabelText(/Li e compreendo as regras/));

    expect(document.querySelector('a[href*="wa.me"]')).toBeNull();
    expect(
      screen.getByText(
        /canal de envio pelo WhatsApp ainda não está disponível/,
      ),
    ).toBeInTheDocument();
  });

  it("copia exatamente a mensagem montada e exibe feedback acessível", async () => {
    envState.configured = true;
    const writeText = vi.fn(async (_text: string) => undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    renderWizard();
    await advanceToReview();
    await userEvent.click(screen.getByLabelText(/Autorizo compartilhar/));
    await userEvent.click(screen.getByLabelText(/Li e compreendo as regras/));

    await userEvent.click(
      screen.getByRole("button", { name: /Copiar mensagem/ }),
    );

    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const copied = String(writeText.mock.calls[0]?.[0]);
    expect(copied).toContain("Maria José Álvares");
    expect(copied).toContain("Enviei essas informações pelo formulário");
    expect(screen.getByText(/Mensagem copiada/)).toBeInTheDocument();
    // Copiar não limpa o formulário:
    expect(screen.getByText("Maria José Álvares")).toBeInTheDocument();
  });

  it("falha da Clipboard API exibe erro honesto, sem simular sucesso", async () => {
    envState.configured = true;
    const writeText = vi.fn(async (_text: string) => {
      throw new Error("denied");
    });
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    renderWizard();
    await advanceToReview();
    await userEvent.click(screen.getByLabelText(/Autorizo compartilhar/));
    await userEvent.click(screen.getByLabelText(/Li e compreendo as regras/));

    await userEvent.click(
      screen.getByRole("button", { name: /Copiar mensagem/ }),
    );

    expect(
      await screen.findByText(/Não foi possível copiar automaticamente/),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Mensagem copiada/)).toBeNull();
  });

  it("abre a mensagem completa em modal, preservando os dados ao fechar", async () => {
    envState.configured = true;
    renderWizard();
    await advanceToReview();

    await userEvent.click(screen.getByLabelText(/Autorizo compartilhar/));
    await userEvent.click(screen.getByLabelText(/Li e compreendo as regras/));
    await userEvent.click(
      screen.getByRole("button", { name: /Ver mensagem completa/ }),
    );

    const dialog = screen.getByRole("dialog", {
      name: /Sua mensagem para a Thaíssa/,
    });
    expect(dialog).toBeInTheDocument();
    expect(dialog.textContent).toContain("Maria José Álvares");
    expect(dialog.textContent).toContain(
      "Enviei essas informações pelo formulário",
    );

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    // Fechar o modal não perde as respostas da revisão.
    expect(screen.getByText("Maria José Álvares")).toBeInTheDocument();
  });

  it("não persiste nem registra os dados do formulário", async () => {
    renderWizard();
    await fillStep1();
    expect(localStorage.length).toBe(0);
    expect(sessionStorage.length).toBe(0);
    expect(document.cookie).toBe("");
  });

  it("não tem violações de acessibilidade na etapa inicial e na revisão", async () => {
    const { container, unmount } = renderWizard();
    expect((await axe(container)).violations).toEqual([]);
    unmount();

    envState.configured = true;
    const second = renderWizard();
    await advanceToReview();
    expect((await axe(second.container)).violations).toEqual([]);
  });
});
