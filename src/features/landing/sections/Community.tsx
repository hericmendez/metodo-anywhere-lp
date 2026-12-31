import { Briefcase, MessagesSquare, Radio, Users } from "lucide-react";
import { useTranslation } from "react-i18next";

import { Reveal } from "@/components/animations/Reveal";
import { Stagger, StaggerItem } from "@/components/animations/Stagger";
import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

import { CommunityCta } from "../components/CommunityCta";

const pillars = [
  {
    icon: Briefcase,
    title: "Vagas remotas todos os dias",
    text: "Oportunidades encontradas em sites de emprego, sempre com o link da fonte para você se candidatar diretamente — sem intermediários.",
  },
  {
    icon: Users,
    title: "Contatos de recrutadores",
    text: "Informações sobre quem contrata, para você chegar mais perto de quem decide. São contatos para usar com profissionalismo e com o currículo atualizado — não uma garantia de indicação.",
  },
  {
    icon: Radio,
    title: "Encontros ao vivo toda semana",
    text: "Dicas de processo seletivo, entrevista, rotina remota e crescimento profissional, com espaço para tirar dúvidas junto com a comunidade.",
  },
  {
    icon: MessagesSquare,
    title: "Conteúdo e conexões",
    text: null, // variante de linguagem via i18n: ver renderização abaixo
  },
] as const;

export function Community() {
  const { t } = useTranslation();
  return (
    <section
      id="comunidade"
      aria-labelledby="comunidade-title"
      className="bg-areia/50"
    >
      <Container>
        <div className="flex flex-col gap-12 py-16 sm:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="A comunidade"
              title={
                <span id="comunidade-title">
                  Tudo o que você precisa, em um único lugar.
                </span>
              }
              description="Quatro pilares sustentam a participação gratuita na comunidade — sem custo para entrar, sem obrigação de contratar qualquer serviço."
            />
          </Reveal>
          <Stagger>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {pillars.map((pillar) => (
                <StaggerItem
                  as="li"
                  key={pillar.title}
                  className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-latte/60 bg-linho p-6"
                >
                  <pillar.icon
                    aria-hidden="true"
                    className="size-8 text-girassol"
                    strokeWidth={1.5}
                  />
                  <h3 className="font-title text-2xl leading-snug font-medium text-espresso">
                    {pillar.title}
                  </h3>
                  <p className="text-cafe">
                    {pillar.text ?? t("comunidadePreparacao")}
                  </p>
                </StaggerItem>
              ))}
            </ul>
          </Stagger>
          <Reveal delay={0.1} className="flex justify-center">
            <CommunityCta size="md" noteId="comunidade-cta-note" />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
