import { z } from "zod";

/**
 * Schemas do Wizard de parceiros (Fase 4), conforme
 * `docs/PARTNER_WIZARD.md` e o contrato em `docs/DATA_CONTRACTS.md`.
 *
 * Os campos de lista (links, temas) são coletados como textarea — um item
 * por linha — e normalizados aqui para arrays. Nenhum preço ou condição
 * comercial é coletado/exibido (decisão D-006).
 */

const requiredTrimmed = (label: string, min: number, max: number) =>
  z
    .string()
    .trim()
    .min(min, `${label} precisa de pelo menos ${min} caracteres.`)
    .max(max, `${label} pode ter no máximo ${max} caracteres.`);

const whatsappPattern = z
  .string()
  .trim()
  .refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 13;
  }, "Informe seu WhatsApp com DDD (ex.: 11 91234-5678).");

const professionalLink = z
  .string()
  .trim()
  .refine((value) => {
    if (value.startsWith("@")) return /^@[\w.]{2,}$/.test(value);
    try {
      const url = new URL(value);
      return url.protocol === "https:" && url.hostname.includes(".");
    } catch {
      return false;
    }
  }, "Use um link HTTPS válido ou um @usuário público.");

const lineList = (label: string, maxItems: number, itemMax: number) =>
  z
    .string()
    .transform((raw) =>
      raw
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line !== ""),
    )
    .refine((items) => items.length === 0 || items.length >= 1, label)
    .refine(
      (items) => items.length <= maxItems,
      `Informe no máximo ${maxItems} itens (um por linha).`,
    )
    .refine(
      (items) => items.every((item) => item.length <= itemMax),
      `Cada item pode ter no máximo ${itemMax} caracteres.`,
    );

export const step1Schema = z.object({
  fullName: requiredTrimmed("O nome completo", 2, 100),
  profession: requiredTrimmed("A profissão/área", 2, 100),
  specialty: requiredTrimmed("A especialidade", 2, 120),
});

export const step2Schema = z.object({
  whatsapp: whatsappPattern,
  email: z.email("Informe um e-mail válido."),
  professionalLinks: z
    .string()
    .transform((raw) =>
      raw
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line !== ""),
    )
    .refine(
      (items) => items.length <= 5,
      "Informe no máximo 5 links (um por linha).",
    )
    .refine(
      (items) =>
        items.every((item) => professionalLink.safeParse(item).success),
      "Algum link está inválido. Use URLs HTTPS ou @usuários públicos.",
    ),
});

export const step3Schema = z.object({
  proposedTopics: lineList("Os temas", 10, 160).refine(
    (items) => items.length >= 1,
    "Conte pelo menos um tema que você gostaria de ensinar.",
  ),
  presentation: requiredTrimmed("A apresentação profissional", 50, 1000),
  relatedExperience: z
    .string()
    .trim()
    .max(1000, "A experiência relacionada pode ter no máximo 1000 caracteres.")
    .optional()
    .default(""),
});

export const step4Schema = z.object({
  partnershipInterest: z.enum(["free", "paid", "undecided"], {
    message: "Escolha como prefere conversar sobre a parceria.",
  }),
  preferredFrequency: requiredTrimmed("A frequência desejada", 2, 80),
  availableDays: z
    .array(z.string().trim().min(1))
    .min(1, "Selecione pelo menos um dia disponível."),
  availableTimeRanges: z
    .array(z.string().trim().min(1))
    .min(1, "Selecione pelo menos uma faixa de horário."),
  preferredFormat: z.enum(["online", "in-person", "both"], {
    message: "Escolha o formato preferido.",
  }),
});

export const consentSchema = z.object({
  communityRulesAcknowledged: z.literal(true, {
    message: "Confirme que você leu as regras de proteção da comunidade.",
  }),
  privacyNoticeAccepted: z.literal(true, {
    message:
      "Confirme o compartilhamento das informações com a Thaíssa pelo WhatsApp.",
  }),
});

export const partnerApplicationSchema = step1Schema
  .extend(step2Schema.shape)
  .extend(step3Schema.shape)
  .extend(step4Schema.shape)
  .extend(consentSchema.shape);

export type PartnerApplication = z.infer<typeof partnerApplicationSchema>;

/**
 * Valores brutos do formulário (antes da validação completa):
 * enums ainda não escolhidos são `undefined` e consentimentos são booleanos
 * livres — o schema completo só aceita os valores finais.
 */
export type PartnerFormValues = Omit<
  PartnerApplication,
  | "professionalLinks"
  | "proposedTopics"
  | "partnershipInterest"
  | "preferredFormat"
  | "communityRulesAcknowledged"
  | "privacyNoticeAccepted"
> & {
  professionalLinks: string;
  proposedTopics: string;
  partnershipInterest: PartnerApplication["partnershipInterest"] | undefined;
  preferredFormat: PartnerApplication["preferredFormat"] | undefined;
  communityRulesAcknowledged: boolean;
  privacyNoticeAccepted: boolean;
};

export const stepSchemas = [
  step1Schema,
  step2Schema,
  step3Schema,
  step4Schema,
  consentSchema,
] as const;

export const partnershipInterestLabels = {
  free: "Apoiador — parceria gratuita",
  paid: "Parceiro oficial — parceria paga",
  undecided: "Quero conversar antes",
} as const;

export const preferredFormatLabels = {
  online: "Online",
  "in-person": "Presencial",
  both: "Online ou presencial",
} as const;
