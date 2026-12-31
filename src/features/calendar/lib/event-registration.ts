import { z } from "zod";

import { buildWhatsAppUrlForPhone, clientWhatsappPhone } from "@/config/env";

/**
 * Inscrição em evento pelo mesmo princípio do cadastro de parceiros:
 * a aplicação monta a mensagem e abre o Click to Chat oficial
 * (`https://wa.me/[telefone]?text=[mensagem]`); o visitante revisa e
 * envia pelo próprio WhatsApp. Nada é armazenado nem enviado por nós —
 * e a abertura do link NÃO é tratada como inscrição confirmada.
 * O telefone vem exclusivamente de `VITE_CLIENT_WHATSAPP`.
 */

export const eventRegistrationSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Informe seu nome completo (nome e sobrenome).")
    .refine(
      (value) => value.split(/\s+/).filter(Boolean).length >= 2,
      "Informe seu nome completo (nome e sobrenome).",
    ),
  email: z
    .string()
    .trim()
    .min(1, "Informe seu e-mail.")
    .email("Informe um e-mail válido."),
});

export type EventRegistrationInput = z.infer<typeof eventRegistrationSchema>;

export type EventRegistrationErrors = Partial<
  Record<keyof EventRegistrationInput, string>
>;

export function validateEventRegistration(
  input: EventRegistrationInput,
): EventRegistrationErrors {
  const parsed = eventRegistrationSchema.safeParse(input);
  if (parsed.success) return {};
  const errors: EventRegistrationErrors = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0];
    if (field === "name" || field === "email") {
      errors[field] ??= issue.message;
    }
  }
  return errors;
}

export function buildEventRegistrationMessage(
  eventTitle: string,
  input: EventRegistrationInput,
): string {
  return [
    `Olá, Thaissa. Tenho interesse em participar do evento ${eventTitle.trim()}. Ainda tem vaga?`,
    "",
    `Nome completo: ${input.name.trim()}`,
    `E-mail: ${input.email.trim()}`,
    "",
    "Obrigado!",
  ].join("\n");
}

/** URL final do WhatsApp com `encodeURIComponent`, ou `null` sem telefone válido. */
export function buildEventRegistrationUrl(
  eventTitle: string,
  input: EventRegistrationInput,
): string | null {
  return buildWhatsAppUrlForPhone(
    clientWhatsappPhone,
    buildEventRegistrationMessage(eventTitle, input),
  );
}
