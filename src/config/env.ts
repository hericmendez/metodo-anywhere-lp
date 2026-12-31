import { z } from "zod";

/**
 * Configuração de ambiente do cliente.
 *
 * Variáveis `VITE_*` são PÚBLICAS: são incorporadas ao bundle e podem ser
 * vistas por visitantes. Servem apenas para montar links públicos
 * (convite da comunidade e Click to Chat do WhatsApp). Nunca usar este
 * mecanismo para segredos. Ver `.env.example`.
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

/**
 * Telefone público do WhatsApp da Thaíssa, usado em todos os Click to Chat
 * (parceiros e inscrições em eventos). Fonte exclusiva:
 * `VITE_CLIENT_WHATSAPP` (sem fallback para a variável legada
 * `VITE_WHATSAPP_PHONE`, removida na correção B1 da auditoria).
 */
export const clientWhatsappPhone: WhatsAppPhoneStatus = resolveWhatsAppPhone(
  import.meta.env.VITE_CLIENT_WHATSAPP,
);

/** Nome legado mantido para os consumidores existentes (Wizard). */
export const whatsappPhone: WhatsAppPhoneStatus = clientWhatsappPhone;

const communityUrlSchema = z.string().refine((value) => {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}, "A URL da comunidade deve ser HTTPS.");

/** Valida um valor bruto de `VITE_COMMUNITY_URL`; inválido/ausente vira `null`. */
export function resolveCommunityUrl(raw: string | undefined): string | null {
  if (raw === undefined || raw.trim() === "") return null;
  const parsed = communityUrlSchema.safeParse(raw.trim());
  return parsed.success ? parsed.data : null;
}

/** Link público de convite da comunidade gratuita (`VITE_COMMUNITY_URL`). */
export const communityUrl: string | null = resolveCommunityUrl(
  import.meta.env.VITE_COMMUNITY_URL,
);

/**
 * Monta a URL pública de Click to Chat, ou `null` quando o telefone não
 * está configurado/válido. A codificação usa `encodeURIComponent`, como
 * exigido pelo formato `https://wa.me/[telefone]?text=[mensagem]`.
 */
export function buildWhatsAppUrl(message?: string): string | null {
  if (clientWhatsappPhone.status !== "configured") {
    return null;
  }
  const base = `https://wa.me/${clientWhatsappPhone.phoneDigits}`;
  if (message !== undefined && message.trim() !== "") {
    return `${base}?text=${encodeURIComponent(message)}`;
  }
  return base;
}

/** Variante explícita sobre um status já resolvido (testável sem env). */
export function buildWhatsAppUrlForPhone(
  phone: WhatsAppPhoneStatus,
  message: string,
): string | null {
  if (phone.status !== "configured") return null;
  return `https://wa.me/${phone.phoneDigits}?text=${encodeURIComponent(message)}`;
}
