import { describe, expect, it } from "vitest";

import {
  partnerApplicationSchema,
  step1Schema,
  step2Schema,
  step3Schema,
  step4Schema,
} from "./partner-wizard.schema";

const validValues = {
  fullName: "Maria José Álvares",
  profession: "Psicóloga",
  specialty: "Carreiras remotas",
  whatsapp: "(11) 91234-5678",
  email: "maria@example.test",
  professionalLinks: "https://linkedin.example.test/maria\n@maria.alvares",
  presentation:
    "Psicóloga com dez anos de experiência em desenvolvimento de carreiras e trabalho remoto para empresas internacionais.",
  proposedTopics: "Currículo para vagas remotas\nEntrevistas online",
  relatedExperience: "",
  partnershipInterest: "undecided" as const,
  preferredFrequency: "1 vez por semana",
  availableDays: ["Segunda"],
  availableTimeRanges: ["Noite"],
  preferredFormat: "online" as const,
  communityRulesAcknowledged: true,
  privacyNoticeAccepted: true,
};

describe("schemas do wizard", () => {
  it("aceita um conjunto completo válido e normaliza listas", () => {
    const parsed = partnerApplicationSchema.parse(validValues);
    expect(parsed.professionalLinks).toEqual([
      "https://linkedin.example.test/maria",
      "@maria.alvares",
    ]);
    expect(parsed.proposedTopics).toEqual([
      "Currículo para vagas remotas",
      "Entrevistas online",
    ]);
  });

  it("etapa 1 rejeita campos obrigatórios vazios/curtos", () => {
    expect(
      step1Schema.safeParse({ fullName: "", profession: "RH", specialty: "X" })
        .success,
    ).toBe(false);
    expect(step1Schema.safeParse(validValues).success).toBe(true);
  });

  it("etapa 2 valida WhatsApp/e-mail e aceita ausência de links", () => {
    expect(
      step2Schema.safeParse({
        whatsapp: "123",
        email: "maria@example.test",
        professionalLinks: "",
      }).success,
    ).toBe(false);
    expect(
      step2Schema.safeParse({
        whatsapp: "11912345678",
        email: "não-é-email",
        professionalLinks: "",
      }).success,
    ).toBe(false);
    const ok = step2Schema.safeParse({
      whatsapp: "(11) 91234-5678",
      email: "maria@example.test",
      professionalLinks: "",
    });
    expect(ok.success).toBe(true);
    if (ok.success) expect(ok.data.professionalLinks).toEqual([]);
  });

  it("etapa 2 rejeita link inválido e mais de 5 links", () => {
    expect(
      step2Schema.safeParse({
        whatsapp: "11912345678",
        email: "maria@example.test",
        professionalLinks: "http://inseguro.example.test",
      }).success,
    ).toBe(false);
    expect(
      step2Schema.safeParse({
        whatsapp: "11912345678",
        email: "maria@example.test",
        professionalLinks: Array.from(
          { length: 6 },
          (_, i) => `@user${i}`,
        ).join("\n"),
      }).success,
    ).toBe(false);
  });

  it("etapa 3 exige tema e apresentação com mínimo de 50 caracteres", () => {
    expect(
      step3Schema.safeParse({
        proposedTopics: "",
        presentation: validValues.presentation,
        relatedExperience: "",
      }).success,
    ).toBe(false);
    expect(
      step3Schema.safeParse({
        proposedTopics: "Currículo",
        presentation: "Curta demais.",
        relatedExperience: "",
      }).success,
    ).toBe(false);
  });

  it("etapa 4 exige interesse, frequência, dias, horários e formato", () => {
    const base = {
      partnershipInterest: "free",
      preferredFrequency: "1 vez por semana",
      availableDays: ["Segunda"],
      availableTimeRanges: ["Noite"],
      preferredFormat: "online",
    };
    expect(step4Schema.safeParse(base).success).toBe(true);
    expect(step4Schema.safeParse({ ...base, availableDays: [] }).success).toBe(
      false,
    );
    expect(
      step4Schema.safeParse({ ...base, partnershipInterest: undefined })
        .success,
    ).toBe(false);
    expect(
      step4Schema.safeParse({ ...base, preferredFormat: undefined }).success,
    ).toBe(false);
  });

  it("schema completo rejeita consentimentos ausentes", () => {
    const parsed = partnerApplicationSchema.safeParse({
      ...validValues,
      privacyNoticeAccepted: false,
    });
    expect(parsed.success).toBe(false);
  });
});
