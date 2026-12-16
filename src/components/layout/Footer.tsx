import { Languages } from "lucide-react";

import { site } from "@/config/site";
import { useLanguagePreferenceOptional } from "@/i18n/language-context";

import { BrandMark } from "./BrandMark";
import { Container } from "./Container";

const languageLabels = {
  masculina: "Masculina",
  feminina: "Feminina",
  neutra: "Neutra",
} as const;

export function Footer() {
  const language = useLanguagePreferenceOptional();
  const currentYear = new Intl.DateTimeFormat("pt-BR", {
    year: "numeric",
    timeZone: site.businessTimeZone,
  }).format(new Date());

  return (
    <footer className="bg-espresso text-linho">
      <Container>
        <div className="flex flex-col gap-4 py-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-title text-2xl font-medium">
              <BrandMark name={site.name} />
            </p>
            <p className="mt-1 max-w-md text-linho/80">{site.tagline}</p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <p className="text-sm tracking-wide text-linho/70">
              © {currentYear} {site.founder} · {site.founderRole}
            </p>
            {/* Preferência de linguagem: acesso discreto no rodapé (refinamento da demo). */}
            <button
              type="button"
              onClick={() => language?.openChooser()}
              className="inline-flex min-h-11 items-center gap-2 font-text text-sm text-linho/70 underline-offset-4 transition-colors hover:text-linho hover:underline"
              aria-label="Alterar versão de linguagem dos textos"
            >
              <Languages
                aria-hidden="true"
                className="size-4"
                strokeWidth={1.5}
              />
              Versão de linguagem:{" "}
              {language?.preference
                ? languageLabels[language.preference]
                : "escolher"}
            </button>
          </div>
        </div>
      </Container>
    </footer>
  );
}
