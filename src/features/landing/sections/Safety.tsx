import { AlertTriangle, Megaphone, ShieldCheck, UserX } from "lucide-react";

import { Reveal } from "@/components/animations/Reveal";
import { Stagger, StaggerItem } from "@/components/animations/Stagger";
import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

// Três sinais essenciais (versão compacta): cobranças para começar,
// proposta boa demais com pressa e canal/empresa não verificáveis.
const warningSigns = [
  "Pede taxa, compra de kit/equipamento ou curso para você começar",
  "Salário alto para quase nenhuma exigência e contratação sem entrevista",
  "Empresa não verificável ou ganho fácil por “tarefinhas”",
] as const;

const guidelines = [
  {
    icon: Megaphone,
    title: "Só a Thaíssa publica",
    text: "No canal de avisos, somente a Thaíssa publica — você sabe de onde vêm as informações.",
  },
  {
    icon: UserX,
    title: "Ninguém vende no seu privado",
    text: "Nem a Thaíssa nem parceiros procuram você no privado para vender sem que você peça antes.",
  },
  {
    icon: ShieldCheck,
    title: "Viu algo suspeito? Avise",
    text: "Se alguém oferecer vaga ou cobrança em nome do grupo, avise na hora. Na dúvida, pesquise a empresa antes de responder.",
  },
] as const;

export function Safety() {
  return (
    <section
      id="seguranca"
      aria-labelledby="seguranca-title"
      className="bg-linho"
    >
      <Container>
        <div className="flex flex-col gap-10 py-14 sm:py-20">
          <Reveal>
            <SectionHeading
              eyebrow="Golpe ou vaga?"
              title={
                <span id="seguranca-title">Sua segurança vem primeiro</span>
              }
              description="Vaga de verdade não cobra para você trabalhar. Desconfie destes sinais:"
            />
          </Reveal>
          <Stagger>
            <ul className="grid gap-4 md:grid-cols-3">
              {warningSigns.map((sign) => (
                <StaggerItem
                  as="li"
                  key={sign}
                  className="flex items-start gap-3 rounded-[var(--radius-card)] border border-latte/60 bg-areia/40 p-5"
                >
                  <AlertTriangle
                    aria-hidden="true"
                    className="mt-0.5 size-6 shrink-0 text-cereja"
                    strokeWidth={1.5}
                  />
                  <p className="text-cafe">{sign}</p>
                </StaggerItem>
              ))}
            </ul>
          </Stagger>

          <Stagger className="grid gap-8 border-t border-latte/70 pt-8 lg:grid-cols-3">
            {guidelines.map((item) => (
              <StaggerItem key={item.title} className="flex flex-col gap-3">
                <item.icon
                  aria-hidden="true"
                  className="size-7 text-girassol"
                  strokeWidth={1.5}
                />
                <h3 className="font-title text-2xl leading-snug font-medium text-espresso">
                  {item.title}
                </h3>
                <p className="text-cafe">{item.text}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </Container>
    </section>
  );
}
