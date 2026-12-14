import { createContext, useContext } from "react";

import type { LanguagePreference } from "./index";

export interface LanguagePreferenceContextValue {
  /** Preferência salva; `null` apenas até a primeira escolha (modal inicial). */
  preference: LanguagePreference | null;
  setPreference: (preference: LanguagePreference) => void;
  openChooser: () => void;
}

export const LanguagePreferenceContext =
  createContext<LanguagePreferenceContextValue | null>(null);

/** Como useLanguagePreference, mas tolera uso fora do provider (testes isolados). */
export function useLanguagePreferenceOptional(): LanguagePreferenceContextValue | null {
  return useContext(LanguagePreferenceContext);
}

export function useLanguagePreference(): LanguagePreferenceContextValue {
  const context = useContext(LanguagePreferenceContext);
  if (context === null) {
    throw new Error(
      "useLanguagePreference deve ser usado dentro de <LanguagePreferenceProvider>.",
    );
  }
  return context;
}
