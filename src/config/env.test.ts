import { describe, expect, it } from "vitest";

import {
  normalizePhoneDigits,
  resolveCommunityUrl,
  resolveWhatsAppPhone,
} from "./env";

describe("resolveWhatsAppPhone", () => {
  it("B1: sem VITE_CLIENT_WHATSAPP o estado é missing (nenhum fallback legado é lido)", () => {
    // env.ts lê exclusivamente VITE_CLIENT_WHATSAPP; com ela ausente não há
    // telefone configurado — a variável legada não ativa nenhum número.
    expect(resolveWhatsAppPhone(undefined)).toEqual({ status: "missing" });
    expect(resolveWhatsAppPhone("")).toEqual({ status: "missing" });
  });

  it("retorna missing quando a variável não está definida", () => {
    expect(resolveWhatsAppPhone(undefined)).toEqual({ status: "missing" });
  });

  it("retorna missing quando a variável está vazia", () => {
    expect(resolveWhatsAppPhone("   ")).toEqual({ status: "missing" });
  });

  it("normaliza e aceita número BR com DDD (13 dígitos)", () => {
    expect(resolveWhatsAppPhone("+55 (11) 91234-5678")).toEqual({
      status: "configured",
      phoneDigits: "5511912345678",
    });
  });

  it("aceita número BR de 12 dígitos (55 + DDD + 8 dígitos)", () => {
    expect(resolveWhatsAppPhone("55 11 1234-5678")).toEqual({
      status: "configured",
      phoneDigits: "551112345678",
    });
  });

  it("rejeita número sem código do país", () => {
    const result = resolveWhatsAppPhone("(11) 91234-5678");
    expect(result.status).toBe("invalid");
  });

  it("rejeita texto sem dígitos suficientes", () => {
    expect(resolveWhatsAppPhone("abc").status).toBe("invalid");
  });
});

describe("resolveCommunityUrl", () => {
  it("aceita URL HTTPS e rejeita ausente/httpa inválida", () => {
    expect(
      resolveCommunityUrl("https://chat.whatsapp.com/Cu0616LiAQU4simE2XJRRW"),
    ).toBe("https://chat.whatsapp.com/Cu0616LiAQU4simE2XJRRW");
    expect(resolveCommunityUrl(undefined)).toBeNull();
    expect(resolveCommunityUrl("  ")).toBeNull();
    expect(resolveCommunityUrl("http://chat.whatsapp.com/x")).toBeNull();
    expect(resolveCommunityUrl("não é url")).toBeNull();
  });
});

describe("normalizePhoneDigits", () => {
  it("remove pontuação e espaços", () => {
    expect(normalizePhoneDigits("+55 (11) 9 1234-5678")).toBe("5511912345678");
  });
});
