import { AlertTriangle, Megaphone, ShieldCheck, UserX } from "lucide-react";

import { Reveal } from "@/components/animations/Reveal";
import { Stagger, StaggerItem } from "@/components/animations/Stagger";
import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

const warningSigns = [
  "Pede taxa para cadastro, treinamento ou para “liberar” a vaga",
  "Exige comprar kit, equipamento ou curso para começar",
  "Salário alto demais para quase nenhuma exigência",
  "Contrata sem entrevista e com muita pressa",
  "Só conversa por WhatsApp e a empresa não aparece em nenhum canal verificável",
  "Paga para curtir vídeo, avaliar produto ou fazer “tarefinhas”",
] as const;

const guidelines = [
  {
    icon: Megaphone,
    title: "Canal de avisos com publicação controlada",
    text: "Na comunidade, somente a Thaíssa publica. Assim, nada se perde no meio das mensagens — e você sabe de onde vêm as informações.",
  },
  {
    icon: UserX,
    title: "Ninguém chama no privado para vender",
    text: "A Thaíssa e os parceiros nunca chamam participantes no privado para vender serviço sem que a pessoa peça antes.",
  },
  {
    icon: ShieldCheck,
    title: "Viu algo suspeito? Avise na hora",
    text: "Se alguém procurar você oferecendo vaga, serviço ou cobrança em nome do grupo, avise imediatamente. Na dúvida, pesquise a empresa e o site oficial antes de responder.",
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
        <div className="flex flex-col gap-12 py-16 sm:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="Golpe ou vaga?"
              title={
                <span id="seguranca-title">Sua segurança vem primeiro</span>
              }
              description="Vaga de verdade não cobra para você trabalhar. Desconfie se aparecer qualquer um destes sinais:"
            />
          </Reveal>
          <Stagger>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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

          <Stagger className="grid gap-8 border-t border-latte/70 pt-10 lg:grid-cols-3">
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
