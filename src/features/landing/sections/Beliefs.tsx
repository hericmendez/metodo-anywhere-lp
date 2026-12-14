import { Reveal } from "@/components/animations/Reveal";
import { Stagger, StaggerItem } from "@/components/animations/Stagger";
import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

const beliefs = [
  {
    myth: "“Home office é só para quem é de tecnologia ou fala inglês.”",
    truth:
      "Trabalho remoto de verdade existe em vendas, atendimento, administrativo, RH e muito mais. O ponto de partida é entender quais funções já são remotas e combinam com a sua experiência.",
  },
  {
    myth: "“Existe uma fórmula mágica para conseguir a vaga rápido.”",
    truth:
      "Não existe fórmula mágica nem garantia de contratação. Existe preparação: currículo e LinkedIn direcionados, estratégia para procurar e preparo para a entrevista.",
  },
  {
    myth: "“Basta se candidatar em massa para alguma vaga aparecer.”",
    truth:
      "Candidatura em massa não funciona. Ler a vaga inteira, verificar se o perfil combina e chegar ao recrutador com profissionalismo aumentam — de verdade — as suas chances.",
  },
  {
    myth: "“Se pedem algo em troca, é assim mesmo.”",
    truth:
      "Vaga de verdade não cobra para você trabalhar. Taxas, compras obrigatórias e promessas fáceis são sinais de alerta — e a comunidade ensina a reconhecê-los.",
  },
] as const;

export function Beliefs() {
  return (
    <section aria-labelledby="crencas-title" className="bg-linho">
      <Container>
        <div className="flex flex-col gap-12 py-16 sm:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="Vamos por partes"
              title={
                <span id="crencas-title">
                  Home office não é bicho de sete cabeças
                </span>
              }
              description="Algumas percepções sobre trabalho remoto afastam quem está começando. Outras, quando ajustadas, viram caminho."
            />
          </Reveal>
          <Stagger>
            <ul className="grid gap-8 sm:grid-cols-2">
              {beliefs.map((item) => (
                <StaggerItem
                  as="li"
                  key={item.myth}
                  className="flex flex-col gap-3 border-t-2 border-latte/70 pt-5"
                >
                  <p className="font-title text-2xl leading-snug text-espresso italic">
                    {item.myth}
                  </p>
                  <p className="text-lg text-cafe">{item.truth}</p>
                </StaggerItem>
              ))}
            </ul>
          </Stagger>
        </div>
      </Container>
    </section>
  );
}
