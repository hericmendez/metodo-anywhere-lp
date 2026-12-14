import { Briefcase, GraduationCap, HeartHandshake } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Reveal } from "@/components/animations/Reveal";
import { Stagger, StaggerItem } from "@/components/animations/Stagger";
import { Container } from "@/components/layout/Container";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";
import { SectionHeading } from "@/components/ui/SectionHeading";

const facts = [
  {
    icon: Briefcase,
    text: "Trabalha de casa desde o início de 2025 para uma empresa americana, na área comercial de um escritório de advocacia imigratória nos EUA.",
  },
  {
    icon: HeartHandshake,
    text: "Antes do home office, passou por vendas, atendimento e gestão de equipes — experiência que hoje compartilha com a comunidade.",
  },
  {
    icon: GraduationCap,
    text: "Estudante de Psicologia, com interesse em desenvolvimento humano e em ajudar pessoas a se prepararem para novas oportunidades.",
  },
] as const;

export function About() {
  const { t } = useTranslation();
  return (
    <section id="sobre" aria-labelledby="sobre-title" className="bg-areia/50">
      <Container>
        <div className="grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <PhotoPlaceholder
            label="Retrato da Thaíssa Ribeiro"
            aspect="landscape"
            shape="arch"
            className="order-2 max-w-md lg:order-1 lg:max-w-none"
          />
          <div className="order-1 flex flex-col gap-8 lg:order-2">
            <Reveal>
              <SectionHeading
                eyebrow="Prazer, Thaíssa"
                title={
                  <span id="sobre-title">
                    Quem vive o home office de verdade
                  </span>
                }
                description="Eu vivo o home office de verdade — e foi mostrando a rotina, sem promessas, que percebi quanta gente precisava de um caminho claro para chegar lá."
              />
            </Reveal>
            <Stagger>
              <ul className="flex flex-col gap-5">
                {facts.map((fact) => (
                  <StaggerItem as="li" key={fact.text} className="flex gap-4">
                    <fact.icon
                      aria-hidden="true"
                      className="mt-1 size-6 shrink-0 text-girassol"
                      strokeWidth={1.5}
                    />
                    <p className="text-lg text-cafe">{fact.text}</p>
                  </StaggerItem>
                ))}
              </ul>
            </Stagger>
            <Reveal delay={0.1}>
              <p className="font-title text-2xl text-espresso italic">
                {t("sobreCitacao")}
              </p>
            </Reveal>
          </div>
        </div>
      </Container>
    </section>
  );
}
