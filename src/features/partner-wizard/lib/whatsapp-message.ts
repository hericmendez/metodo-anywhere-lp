import {
  partnershipInterestLabels,
  preferredFormatLabels,
  type PartnerApplication,
} from "../schemas/partner-wizard.schema";

/**
 * Monta a mensagem organizada enviada pelo visitante à Thaíssa via
 * Click to Chat. Texto puro, seções claras, campos vazios omitidos.
 * Nenhuma linguagem de aprovação, cobrança ou compromisso.
 */
export function buildPartnerMessage(data: PartnerApplication): string {
  const sections: string[] = [
    "Olá, Thaíssa! Tenho interesse em apresentar uma proposta de parceria com o Método Anywhere.",
  ];

  const about = [
    `Nome: ${data.fullName}`,
    `Profissão/área: ${data.profession}`,
    `Especialidade: ${data.specialty}`,
  ].join("\n");
  sections.push(`SOBRE MIM\n${about}`);

  const contact = [`WhatsApp: ${data.whatsapp}`, `E-mail: ${data.email}`].join(
    "\n",
  );
  sections.push(`CONTATO\n${contact}`);

  if (data.professionalLinks.length > 0) {
    sections.push(
      `PRESENÇA PROFISSIONAL\n${data.professionalLinks.map((l) => `- ${l}`).join("\n")}`,
    );
  }

  const proposalLines = [
    `Temas:\n${data.proposedTopics.map((t) => `- ${t}`).join("\n")}`,
    `Apresentação:\n${data.presentation}`,
  ];
  if (data.relatedExperience?.trim()) {
    proposalLines.push(
      `Experiência relacionada:\n${data.relatedExperience.trim()}`,
    );
  }
  sections.push(`PROPOSTA DE CONTEÚDO\n${proposalLines.join("\n")}`);

  sections.push(
    [
      "MODELO DE PARCERIA",
      `Interesse: ${partnershipInterestLabels[data.partnershipInterest]}`,
      `Frequência desejada: ${data.preferredFrequency}`,
    ].join("\n"),
  );

  sections.push(
    [
      "DISPONIBILIDADE",
      `Dias: ${data.availableDays.join(", ")}`,
      `Horários: ${data.availableTimeRanges.join(", ")}`,
      `Formato: ${preferredFormatLabels[data.preferredFormat]}`,
    ].join("\n"),
  );

  sections.push("Enviei essas informações pelo formulário da landing page.");

  return sections.join("\n\n");
}
