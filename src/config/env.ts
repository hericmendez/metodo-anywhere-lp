import { z } from "zod";

/**
 * Configuração de ambiente do cliente.
 *
 * `VITE_WHATSAPP_PHONE` é uma variável PÚBLICA: é incorporada ao bundle e
 * pode ser vista por visitantes. Serve apenas para montar links públicos de
 * Click to Chat (`wa.me`). Nunca usar este mecanismo para segredos.
 */

export type WhatsAppPhoneStatus =
  | { status: "configured"; phoneDigits: string }
  | { status: "missing" }
  | { status: "invalid"; reason: string };

const phoneDigitsSchema = z
  .string()
  .regex(/^\d+$/, "O número deve conter apenas dígitos.")
  .refine(
    (digits) => digits.startsWith("55"),
    "O número deve incluir o código do país (55).",
  )
  .refine(
    (digits) => digits.length === 12 || digits.length === 13,
    "O número deve ter 12 ou 13 dígitos (55 + DDD + número).",
  );

/** Normaliza qualquer entrada para apenas dígitos. */
export function normalizePhoneDigits(raw: string): string {
  return raw.replace(/\D/g, "");
}

/**
 * Valida um valor bruto da variável de WhatsApp.
 * Retorna uma situação explícita para a UI tratar sem gerar links inválidos.
 */
export function resolveWhatsAppPhone(
  raw: string | undefined,
): WhatsAppPhoneStatus {
  if (raw === undefined || raw.trim() === "") {
    return { status: "missing" };
  }

  const digits = normalizePhoneDigits(raw);
  const parsed = phoneDigitsSchema.safeParse(digits);

  if (!parsed.success) {
    const reason =
      parsed.error.issues[0]?.message ?? "Formato de telefone inválido.";
    return { status: "invalid", reason };
  }

  return { status: "configured", phoneDigits: parsed.data };
}

/** Telefone de WhatsApp resolvido a partir do ambiente atual. */
export const whatsappPhone: WhatsAppPhoneStatus = resolveWhatsAppPhone(
  import.meta.env.VITE_WHATSAPP_PHONE,
);

/**
 * Monta a URL pública de Click to Chat, ou `null` quando o telefone não
 * está configurado/válido. A Fase 1 não monta mensagens funcionais — esta
 * função apenas garante que nenhum componente gerará link inválido.
 */
export function buildWhatsAppUrl(message?: string): string | null {
  if (whatsappPhone.status !== "configured") {
    return null;
  }
  const url = new URL(`https://wa.me/${whatsappPhone.phoneDigits}`);
  if (message !== undefined && message.trim() !== "") {
    url.searchParams.set("text", message);
  }
  return url.toString();
}
