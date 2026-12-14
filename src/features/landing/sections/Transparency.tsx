import { BadgeCheck, HandHeart, Scale } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

const points = [
  {
    icon: BadgeCheck,
    title: "A comunidade é gratuita",
    text: "Tudo o que é compartilhado na comunidade é gratuito. Você não precisa contratar nada para participar.",
  },
  {
    icon: Scale,
    title: "Sem promessa de emprego",
    text: "Não prometo emprego: prometo mostrar o caminho, com honestidade, e ajudar você a chegar preparado à próxima oportunidade.",
  },
  {
    icon: HandHeart,
    title: "Serviços opcionais, sem obrigação",
    text: "Para quem quiser investir na própria preparação, são indicados profissionais de confiança em currículo, LinkedIn, inglês para entrevistas e mentoria individual de carreira. São opcionais — nunca uma condição para estar na comunidade.",
  },
] as const;

export function Transparency() {
  return (
    <section
      id="transparencia"
      aria-labelledby="transparencia-title"
      className="bg-areia/50"
    >
      <Container>
        <div className="flex flex-col gap-10 py-16 sm:py-24">
          <SectionHeading
            eyebrow="Transparência"
            title={
              <span id="transparencia-title">Claro desde o primeiro dia</span>
            }
          />
          <ul className="grid gap-6 lg:grid-cols-3">
            {points.map((point) => (
              <li
                key={point.title}
                className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-latte/60 bg-linho p-6"
              >
                <point.icon
                  aria-hidden="true"
                  className="size-8 text-girassol"
                  strokeWidth={1.5}
                />
                <h3 className="font-title text-2xl leading-snug font-medium text-espresso">
                  {point.title}
                </h3>
                <p className="text-cafe">{point.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
