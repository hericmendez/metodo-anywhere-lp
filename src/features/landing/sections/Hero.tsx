import { ArrowDown } from "lucide-react";

import { Container } from "@/components/layout/Container";
import { PhotoPlaceholder } from "@/components/ui/PhotoPlaceholder";

import { CommunityCta } from "../components/CommunityCta";

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="hero-brand-gradient">
      <Container>
        <div className="grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div className="flex flex-col items-start gap-6">
            <p className="font-text text-sm font-medium tracking-[0.3em] text-latte uppercase">
              Comunidade gratuita · Método Anywhere
            </p>
            <h1
              id="hero-title"
              className="font-title text-5xl leading-[1.05] font-medium text-linho sm:text-6xl lg:text-7xl"
            >
              O caminho até o seu{" "}
              <em className="text-girassol italic">home office</em>, um passo de
              cada vez.
            </h1>
            <p className="max-w-xl text-xl text-linho/85">
              O Método Anywhere é uma comunidade gratuita que ajuda você a
              encontrar oportunidades de trabalho remoto e se preparar para os
              processos seletivos — com vagas, contatos, encontros ao vivo e
              orientação prática.
            </p>
            <p className="font-title text-2xl text-linho italic sm:text-3xl">
              “Eu não entrego a vaga. Eu te mostro o caminho.”
            </p>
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
          </div>

          <PhotoPlaceholder
            label="Fotografia da Thaíssa em seu cantinho de trabalho"
            aspect="portrait"
            shape="arch"
            className="mx-auto max-w-md lg:max-w-none"
          />
        </div>
      </Container>
    </section>
  );
}
