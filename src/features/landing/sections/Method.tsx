import { Reveal } from "@/components/animations/Reveal";
import { Stagger, StaggerItem } from "@/components/animations/Stagger";
import { Container } from "@/components/layout/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";

const steps = [
  {
    title: "Entender o mercado",
    text: "Descobrir quais funções já são remotas e qual combina com a sua experiência.",
  },
  {
    title: "Preparar currículo e LinkedIn",
    text: "Direcionados para a vaga remota, sem os erros que eliminam logo de cara.",
  },
  {
    title: "Saber onde procurar",
    text: "As plataformas certas e como usar cada uma delas a seu favor.",
  },
  {
    title: "Chegar até o recrutador",
    text: "Como abordar quem contrata, sem parecer insistente.",
  },
  {
    title: "Mandar bem na entrevista",
    text: "Comunicação, postura e preparo para a conversa online.",
  },
] as const;

export function Method() {
  return (
    <section id="metodo" aria-labelledby="metodo-title" className="bg-linho">
      <Container>
        <div className="flex flex-col gap-12 py-16 sm:py-24">
          <Reveal>
            <SectionHeading
              eyebrow="O método"
              title={
                <span id="metodo-title">
                  Os 5 passos até a sua primeira vaga
                </span>
              }
              description="Um passo de cada vez, na ordem em que a preparação acontece — para que, um dia, você não precise mais de ajuda para encontrar a sua próxima vaga."
            />
          </Reveal>
          <Stagger>
            <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
              {/* Linha de progressão apenas decorativa no desktop; no mobile a sequência é vertical */}
              <span
                aria-hidden="true"
                className="absolute top-6 right-[10%] left-[10%] hidden h-px bg-latte lg:block"
              />
              {steps.map((step, index) => (
                <StaggerItem
                  as="li"
                  key={step.title}
                  className="relative flex flex-col gap-3"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-12 items-center justify-center rounded-full border border-girassol bg-linho font-title text-2xl font-medium text-espresso"
                  >
                    {index + 1}
                  </span>
                  <span className="sr-only">Passo {index + 1}:</span>
                  <h3 className="font-title text-2xl leading-snug font-medium text-espresso">
                    {step.title}
                  </h3>
                  <p className="text-cafe">{step.text}</p>
                </StaggerItem>
              ))}
            </ol>
          </Stagger>
          <Reveal delay={0.1}>
            <p className="max-w-2xl font-title text-2xl text-espresso italic">
              E depois da primeira vaga? Você já tem experiência remota no
              currículo e sabe o caminho. Isso é autonomia.
            </p>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
