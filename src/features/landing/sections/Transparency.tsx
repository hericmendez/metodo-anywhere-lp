import { BadgeCheck, HandHeart, Scale } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Reveal } from "@/components/animations/Reveal";
import { Stagger, StaggerItem } from "@/components/animations/Stagger";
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
    text: null, // variante de linguagem via i18n: ver renderização abaixo
  },
  {
    icon: HandHeart,
    title: "Serviços opcionais, sem obrigação",
    text: "Para quem quiser investir na própria preparação, são indicados profissionais de confiança em currículo, LinkedIn, inglês para entrevistas e mentoria individual de carreira. São opcionais — nunca uma condição para estar na comunidade.",
  },
] as const;

export function Transparency() {
  const { t } = useTranslation();
  return (
    <section
      id="transparencia"
      aria-labelledby="transparencia-title"
      className="bg-areia/50"
    >
      <Container>
        <div className="flex flex-col gap-10 py-16 sm:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="Transparência"
              title={
                <span id="transparencia-title">Claro desde o primeiro dia</span>
              }
            />
          </Reveal>
          <Stagger>
            <ul className="grid gap-6 lg:grid-cols-3">
              {points.map((point) => (
                <StaggerItem
                  as="li"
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
                  <p className="text-cafe">
                    {point.text ?? t("transparenciaPromessa")}
                  </p>
                </StaggerItem>
              ))}
            </ul>
          </Stagger>
        </div>
      </Container>
    </section>
  );
}
