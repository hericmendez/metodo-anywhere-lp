import { ArrowDown } from "lucide-react";

import { Reveal } from "@/components/animations/Reveal";
import { Container } from "@/components/layout/Container";
import { site } from "@/config/site";

/**
 * Hero reconstruída (Refinamento Visual III) como extensão digital do
 * wallpaper oficial (`docs/user/Papel_de_parede...png`): pilha centrada,
 * respiro amplo e poucos elementos — selo "Comunidade gratuita", título
 * serifado bicolor (Linho + Girassol itálico), tagline, fio dourado,
 * assinatura (🌻 placeholder temporário do símbolo até os arquivos
 * oficiais chegarem) e um único CTA principal.
 *
 * O link secundário para a comunidade só aparece se `site.communityUrl`
 * estiver configurado (hoje `null` — pendência da cliente; nenhum destino
 * fictício é inventado). Conteúdo explicativo removido daqui já vive nas
 * seções seguintes (Sobre/Comunidade).
 */
export function Hero() {
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="hero-brand-gradient hero-viewport-height relative -mt-[68px] flex flex-col"
    >
      <Container className="relative z-10 flex flex-1 flex-col">
        <div className="flex flex-1 flex-col items-center justify-center gap-8 pt-[124px] pb-32 text-center sm:gap-10 sm:pt-[148px] sm:pb-44">
          <Reveal amount={0.6}>
            <p className="rounded-full border border-girassol/70 px-5 py-2 font-text text-xs font-medium tracking-[0.3em] text-girassol uppercase sm:text-sm">
              Comunidade gratuita
            </p>
          </Reveal>

          <Reveal amount={0.6} delay={0.08}>
            <h1
              id="hero-title"
              className="font-title text-6xl leading-[1.02] font-medium text-linho sm:text-7xl lg:text-8xl"
            >
              Método <em className="text-girassol italic">Anywhere</em>
            </h1>
          </Reveal>

          <Reveal amount={0.5} delay={0.16}>
            <p className="max-w-2xl text-lg text-linho/85 sm:text-xl">
              {site.tagline}
            </p>
          </Reveal>

          <Reveal amount={0.5} delay={0.22}>
            <span aria-hidden="true" className="block h-px w-16 bg-girassol" />
          </Reveal>

          <Reveal amount={0.5} delay={0.28}>
            <div className="flex items-center gap-3 text-left">
              <span
                aria-hidden="true"
                className="text-3xl leading-none sm:text-4xl"
              >
                🌻
              </span>
              <div>
                <p className="font-title text-2xl leading-tight font-medium text-linho sm:text-3xl">
                  Thaíssa Ribeiro
                </p>
                <p className="font-text text-[0.65rem] font-medium tracking-[0.3em] text-latte uppercase sm:text-xs">
                  Home office de verdade
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal amount={0.5} delay={0.36}>
            <div className="flex flex-col items-center gap-4">
              <a
                href="#metodo"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-girassol px-8 font-text text-lg font-medium tracking-wide text-espresso transition-colors hover:bg-latte"
              >
                Conhecer o método
                <ArrowDown
                  aria-hidden="true"
                  className="size-5"
                  strokeWidth={1.5}
                />
              </a>
              {site.communityUrl !== null &&
                site.communityUrl.trim() !== "" && (
                  <a
                    href={site.communityUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-text text-base text-linho/80 underline-offset-4 transition-colors hover:text-linho hover:underline"
                  >
                    Entrar para a comunidade gratuita
                  </a>
                )}
            </div>
          </Reveal>
        </div>
      </Container>
      {/* Fade Hero → próxima seção (mantido do refinamento anterior). */}
      <div aria-hidden="true" className="hero-bottom-fade" />
    </section>
  );
}
