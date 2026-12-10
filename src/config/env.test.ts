import { describe, expect, it } from "vitest";

import { normalizePhoneDigits, resolveWhatsAppPhone } from "./env";

describe("resolveWhatsAppPhone", () => {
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

describe("normalizePhoneDigits", () => {
  it("remove pontuação e espaços", () => {
    expect(normalizePhoneDigits("+55 (11) 9 1234-5678")).toBe("5511912345678");
  });
});
