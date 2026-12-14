import { describe, expect, it } from "vitest";

import type { PartnerApplication } from "../schemas/partner-wizard.schema";
import { buildPartnerMessage } from "./whatsapp-message";

const application: PartnerApplication = {
  fullName: "Maria José Álvares",
  profession: "Psicóloga",
  specialty: "Carreiras remotas",
  whatsapp: "(11) 91234-5678",
  email: "maria@example.test",
  professionalLinks: ["https://linkedin.example.test/maria", "@maria.alvares"],
  presentation:
    "Psicóloga com dez anos de experiência em desenvolvimento de carreiras e trabalho remoto para empresas internacionais.",
  proposedTopics: ["Currículo para vagas remotas", "Entrevistas online"],
  relatedExperience: "Palestras sobre transição de carreira.",
  partnershipInterest: "free",
  preferredFrequency: "1 vez por semana",
  availableDays: ["Segunda", "Quarta"],
  availableTimeRanges: ["Noite"],
  preferredFormat: "online",
  communityRulesAcknowledged: true,
  privacyNoticeAccepted: true,
};

describe("buildPartnerMessage", () => {
  it("monta a mensagem organizada por seções, sem campos vazios", () => {
    const message = buildPartnerMessage(application);

    expect(message).toContain(
      "Olá, Thaíssa! Tenho interesse em apresentar uma proposta",
    );
    expect(message).toContain("SOBRE MIM\nNome: Maria José Álvares");
    expect(message).toContain("Profissão/área: Psicóloga");
    expect(message).toContain("- https://linkedin.example.test/maria");
    expect(message).toContain("- @maria.alvares");
    expect(message).toContain("- Currículo para vagas remotas");
    expect(message).toContain("Experiência relacionada:");
    expect(message).toContain("Interesse: Apoiador — parceria gratuita");
    expect(message).toContain("Dias: Segunda, Quarta");
    expect(message).toContain("Formato: Online");
    expect(message).toContain(
      "Enviei essas informações pelo formulário da landing page.",
    );
    // Nenhum resíduo técnico do contrato:
    expect(message).not.toContain("partnershipInterest");
    expect(message).not.toContain("privacyNoticeAccepted");
    expect(message).not.toContain("{");
  });

  it("omite seções opcionais vazias (links e experiência)", () => {
    const message = buildPartnerMessage({
      ...application,
      professionalLinks: [],
      relatedExperience: "",
    });
    expect(message).not.toContain("PRESENÇA PROFISSIONAL");
    expect(message).not.toContain("Experiência relacionada");
  });

  it("codifica acentos e quebras de linha corretamente para URL (URLSearchParams)", () => {
    const message = buildPartnerMessage(application);
    const url = new URL("https://wa.me/5511912345678");
    url.searchParams.set("text", message);
    const roundtrip = new URLSearchParams(url.search);
    expect(roundtrip.get("text")).toBe(message);
    expect(decodeURIComponent(url.searchParams.get("text") ?? "")).toBe(
      message,
    );
    expect(url.search).not.toContain("Álvares");
    expect(url.search).toContain("%C3%81");
  });
});
