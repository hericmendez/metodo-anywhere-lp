import { ArrowDown } from "lucide-react";

import { Reveal } from "@/components/animations/Reveal";
import { Container } from "@/components/layout/Container";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";

import { CommunityCta } from "../components/CommunityCta";

export function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="hero-brand-gradient relative -mt-[68px]"
    >
      <Container className="relative z-10">
        <div className="grid items-center gap-12 pt-[124px] pb-20 sm:pt-[148px] sm:pb-28 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="flex flex-col items-start gap-6">
            <Reveal amount={0.6}>
              <p className="font-text text-sm font-medium tracking-[0.3em] text-latte uppercase">
                Comunidade gratuita · Método Anywhere
              </p>
            </Reveal>
            <Reveal amount={0.6} delay={0.08}>
              <h1
                id="hero-title"
                className="font-title text-5xl leading-[1.05] font-medium text-linho sm:text-6xl lg:text-7xl"
              >
                O caminho até o seu{" "}
                <em className="text-girassol italic">home office</em>, um passo
                de cada vez.
              </h1>
            </Reveal>
            <Reveal amount={0.5} delay={0.16}>
              <p className="max-w-xl text-xl text-linho/85">
                O Método Anywhere é uma comunidade gratuita que ajuda você a
                encontrar oportunidades de trabalho remoto e se preparar para os
                processos seletivos — com vagas, contatos, encontros ao vivo e
                orientação prática.
              </p>
            </Reveal>
            <Reveal amount={0.5} delay={0.24}>
              <p className="font-title text-2xl text-linho italic sm:text-3xl">
                “Eu não entrego a vaga. Eu te mostro o caminho.”
              </p>
            </Reveal>
            <Reveal amount={0.5} delay={0.32}>
              <div className="flex flex-wrap items-start gap-4">
                <CommunityCta variant="gold" noteId="hero-cta-note" />
                <a
                  href="#metodo"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-linho/70 px-7 font-text text-lg font-medium tracking-wide text-linho transition-colors hover:bg-linho/10"
                >
                  Conhecer o método
                  <ArrowDown aria-hidden="true" className="size-5" />
                </a>
              </div>
            </Reveal>
          </div>

          <Reveal amount={0.3} delay={0.15}>
            <PhotoPlaceholder
              label="Fotografia da Thaíssa em seu cantinho de trabalho"
              aspect="portrait"
              shape="arch"
              className="mx-auto max-w-md lg:max-w-none"
            />
          </Reveal>
        </div>
      </Container>
      {/*
        Transição gradual Hero → próxima seção (refinamento visual II):
        camada decorativa na base que sai do espresso da Hero, passa por
        tons intermediários de café/latte e termina exatamente na cor de
        fundo renderizada da próxima seção (areia 50% sobre o linho do body).
        Absoluta e pointer-events-none: não altera alturas nem-layout.
      */}
      <div aria-hidden="true" className="hero-bottom-fade" />
    </section>
  );
}
