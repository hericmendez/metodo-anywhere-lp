import i18n from "i18next";
import { initReactI18next } from "react-i18next";

/**
 * Personalização de linguagem da DEMO (branch demo/apresentacao-cliente).
 *
 * Fonte de verdade: PDFs de boas-vindas em docs/user/ (Homens/Mulheres).
 * Leitura integral dos dois documentos mostra que eles são idênticos,
 * exceto a página final, onde mudam apenas adjetivos flexionados:
 * "sozinho/preparado" (versão masculina) x "sozinha/preparada" (feminina).
 *
 * Por isso os recursos compartilham toda a estrutura e variam SOMENTE os
 * trechos que realmente diferem nas páginas. A variante neutra reutiliza
 * as formulações já neutras do projeto e, nos trechos flexionados, usa
 * construções sem adjetivo de gênero (ex.: "por conta própria").
 *
 * Os idiomas do i18next são as próprias preferências da demo:
 * "masculina" | "feminina" | "neutra" (não são locales de tradução).
 */
export const LANGUAGE_PREFERENCES = [
  "masculina",
  "feminina",
  "neutra",
] as const;
export type LanguagePreference = (typeof LANGUAGE_PREFERENCES)[number];

export const LANGUAGE_STORAGE_KEY = "metodo-anywhere:linguagem-demo";

export function isLanguagePreference(
  value: unknown,
): value is LanguagePreference {
  return value === "masculina" || value === "feminina" || value === "neutra";
}

export function readStoredLanguagePreference(): LanguagePreference | null {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isLanguagePreference(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function persistLanguagePreference(
  preference: LanguagePreference,
): void {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, preference);
  } catch {
    // localStorage indisponível: a preferência vale só para a sessão.
  }
}

const masculina = {
  fechamentoTitulo: "Você não precisa descobrir tudo sozinho.",
  fechamentoParagrafo:
    "Entre para a comunidade gratuita, prepare-se passo a passo e construa o caminho até o seu home office — com autonomia para continuar sozinho depois.",
  sobreCitacao: "“Você não precisa descobrir tudo sozinho.”",
  transparenciaPromessa:
    "Não prometo emprego: prometo mostrar o caminho, com honestidade, e ajudar você a chegar preparado à próxima oportunidade.",
  comunidadePreparacao:
    "Orientações práticas e uma rede de pessoas buscando o mesmo que você: chegar preparado à próxima oportunidade.",
} as const;

const feminina = {
  fechamentoTitulo: "Você não precisa descobrir tudo sozinha.",
  fechamentoParagrafo:
    "Entre para a comunidade gratuita, prepare-se passo a passo e construa o caminho até o seu home office — com autonomia para continuar sozinha depois.",
  sobreCitacao: "“Você não precisa descobrir tudo sozinha.”",
  transparenciaPromessa:
    "Não prometo emprego: prometo mostrar o caminho, com honestidade, e ajudar você a chegar preparada à próxima oportunidade.",
  comunidadePreparacao:
    "Orientações práticas e uma rede de pessoas buscando o mesmo que você: chegar preparada à próxima oportunidade.",
} as const;

const neutra = {
  fechamentoTitulo: "Você não precisa descobrir tudo por conta própria.",
  fechamentoParagrafo:
    "Entre para a comunidade gratuita, prepare-se passo a passo e construa o caminho até o seu home office — com autonomia para seguir esse caminho depois.",
  sobreCitacao: "“Você não precisa descobrir tudo por conta própria.”",
  transparenciaPromessa:
    "Não prometo emprego: prometo mostrar o caminho, com honestidade, e ajudar você a chegar à sua próxima oportunidade.",
  comunidadePreparacao:
    "Orientações práticas e uma rede de pessoas buscando o mesmo que você: construir o caminho até a sua próxima oportunidade.",
} as const;

void i18n.use(initReactI18next).init({
  // Leitura síncrona do localStorage ANTES do primeiro render (ver main.tsx):
  // a preferência já vale na primeira pintura, sem flash de outra versão.
  // Sem preferência salva, o padrão é "masculina" (textos já publicados);
  // a escolha é solicitada pelo modal de boas-vindas da demo.
  lng: readStoredLanguagePreference() ?? "masculina",
  fallbackLng: "masculina",
  resources: {
    masculina: { translation: masculina },
    feminina: { translation: feminina },
    neutra: { translation: neutra },
  },
  interpolation: { escapeValue: false },
});

export default i18n;
