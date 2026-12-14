import { useTranslation } from "react-i18next";

import { Reveal } from "@/components/animations/Reveal";
import { Container } from "@/components/layout/Container";

import { CommunityCta } from "../components/CommunityCta";

export function FinalCta() {
  const { t } = useTranslation();
  return (
    <section
      aria-labelledby="cta-final-title"
      className="bg-espresso text-linho"
    >
      <Container>
        <div className="flex flex-col items-start gap-8 py-16 sm:py-24">
          <Reveal amount={0.4}>
            <div className="flex flex-col items-start gap-8">
              <p className="font-text text-sm font-medium tracking-[0.3em] text-latte uppercase">
                Primeiro passo
              </p>
              <h2
                id="cta-final-title"
                className="max-w-3xl font-title text-4xl leading-tight font-medium sm:text-6xl"
              >
                {t("fechamentoTitulo")}
              </h2>
            </div>
          </Reveal>
          <Reveal amount={0.4} delay={0.1}>
            <div className="flex flex-col items-start gap-8">
              <span aria-hidden="true" className="h-px w-16 bg-girassol" />
              <p className="max-w-2xl text-xl text-linho/85">
                {t("fechamentoParagrafo")}
              </p>
              <CommunityCta variant="gold" noteId="cta-final-note" />
              <p className="font-title text-2xl text-linho italic">
                Home office não é bicho de sete cabeças. Bora fazer acontecer?
              </p>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
