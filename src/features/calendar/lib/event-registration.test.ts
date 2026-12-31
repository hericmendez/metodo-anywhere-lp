import { describe, expect, it, vi } from "vitest";

const envState = vi.hoisted(() => ({ phone: "5511952729634" }));

vi.mock("@/config/env", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/config/env")>();
  return {
    ...original,
    clientWhatsappPhone: original.resolveWhatsAppPhone(envState.phone),
  };
});

import {
  buildEventRegistrationMessage,
  buildEventRegistrationUrl,
  validateEventRegistration,
} from "./event-registration";

describe("validateEventRegistration", () => {
  it("exige nome completo e e-mail válido", () => {
    expect(validateEventRegistration({ name: "", email: "" })).toEqual({
      name: expect.any(String),
      email: expect.any(String),
    });
    expect(
      validateEventRegistration({ name: "Maria", email: "maria@exemplo.com" })
        .name,
    ).toBeTruthy();
    expect(
      validateEventRegistration({
        name: "Maria Silva",
        email: "não-é-email",
      }).email,
    ).toBeTruthy();
    expect(
      validateEventRegistration({
        name: "Maria Silva",
        email: "maria@exemplo.com",
      }),
    ).toEqual({});
  });
});

describe("buildEventRegistrationMessage", () => {
  it("monta a mensagem no formato aprovado, com o evento identificado", () => {
    expect(
      buildEventRegistrationMessage("Currículo ao vivo", {
        name: " Maria Silva ",
        email: " maria@exemplo.com ",
      }),
    ).toBe(
      [
        "Olá, Thaissa. Tenho interesse em participar do evento Currículo ao vivo. Ainda tem vaga?",
        "",
        "Nome completo: Maria Silva",
        "E-mail: maria@exemplo.com",
        "",
        "Obrigado!",
      ].join("\n"),
    );
  });
});

describe("buildEventRegistrationUrl", () => {
  it("usa o telefone da variável de ambiente e encodeURIComponent", () => {
    const url = buildEventRegistrationUrl("Ação & café: edição #1", {
      name: "José Álvares",
      email: "jose@exemplo.com",
    });
    expect(url).not.toBeNull();
    const parsed = new URL(url as string);
    expect(parsed.origin + parsed.pathname).toBe("https://wa.me/5511952729634");
    expect(
      (url as string).startsWith("https://wa.me/5511952729634?text="),
    ).toBe(true);
    // Caracteres especiais codificados (não crus na URL):
    expect(url).not.toContain("José");
    expect(url).toContain(encodeURIComponent("José Álvares"));
    expect(decodeURIComponent(parsed.searchParams.get("text") ?? "")).toContain(
      "evento Ação & café: edição #1",
    );
  });

  it("retorna null quando o telefone está ausente/inválido", async () => {
    const { buildWhatsAppUrlForPhone, resolveWhatsAppPhone } =
      await import("@/config/env");
    expect(
      buildWhatsAppUrlForPhone(resolveWhatsAppPhone(undefined), "oi"),
    ).toBeNull();
    expect(
      buildWhatsAppUrlForPhone(resolveWhatsAppPhone("123"), "oi"),
    ).toBeNull();
  });
});
