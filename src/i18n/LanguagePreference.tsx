import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useTranslation } from "react-i18next";

import {
  LANGUAGE_PREFERENCES,
  persistLanguagePreference,
  readStoredLanguagePreference,
  type LanguagePreference,
} from "./index";
import { LanguagePreferenceContext } from "./language-context";

const OPTION_LABELS: Record<LanguagePreference, string> = {
  masculina: "Masculina",
  feminina: "Feminina",
  neutra: "Neutra",
};

/**
 * Modal de escolha de linguagem da demo.
 * Não pergunta gênero/identidade: apenas qual versão textual a pessoa prefere.
 * Aparece no primeiro acesso e pode ser reaberto a qualquer momento no cabeçalho.
 */
function LanguageChooserModal(props: {
  preference: LanguagePreference | null;
  onSelect: (preference: LanguagePreference) => void;
  onClose: (() => void) | null;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (props.onClose === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") props.onClose?.();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [props]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/60 p-4"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="linguagem-titulo"
        className="w-full max-w-md rounded-[var(--radius-card)] bg-linho p-6 shadow-[0_16px_48px_rgba(42,28,21,0.22)] sm:p-8"
      >
        <p className="font-text text-sm font-medium tracking-[0.3em] text-cafe uppercase">
          Método Anywhere
        </p>
        <h2
          id="linguagem-titulo"
          ref={headingRef}
          tabIndex={-1}
          className="mt-3 font-title text-3xl leading-tight font-medium text-espresso outline-none"
        >
          Para personalizar sua experiência, qual versão de linguagem você
          prefere?
        </h2>
        <p className="mt-3 font-text text-base text-cafe">
          É só a versão dos textos — você pode alterar quando quiser, na opção
          “Versão de linguagem” no rodapé da página.
        </p>
        <div
          className="mt-6 flex flex-col gap-3"
          role="group"
          aria-label="Versão de linguagem"
        >
          {LANGUAGE_PREFERENCES.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={props.preference === option}
              onClick={() => props.onSelect(option)}
              className={
                props.preference === option
                  ? "min-h-12 rounded-full bg-espresso px-6 font-text text-lg font-medium text-linho"
                  : "min-h-12 rounded-full border border-cafe bg-transparent px-6 font-text text-lg font-medium text-espresso transition-colors hover:bg-areia"
              }
            >
              {OPTION_LABELS[option]}
            </button>
          ))}
        </div>
        {props.onClose !== null && (
          <button
            type="button"
            onClick={props.onClose}
            className="mt-4 min-h-11 w-full font-text text-base font-medium text-cafe underline-offset-4 hover:underline"
          >
            Fechar
          </button>
        )}
      </div>
    </div>
  );
}

export function LanguagePreferenceProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { i18n } = useTranslation();
  // Inicialização síncrona a partir do localStorage: já vale no primeiro render.
  const [preference, setPreferenceState] = useState<LanguagePreference | null>(
    () => readStoredLanguagePreference(),
  );
  const [chooserOpen, setChooserOpen] = useState<boolean>(
    () => preference === null,
  );

  const setPreference = useCallback(
    (next: LanguagePreference) => {
      persistLanguagePreference(next);
      setPreferenceState(next);
      setChooserOpen(false);
      void i18n.changeLanguage(next);
    },
    [i18n],
  );

  const openChooser = useCallback(() => setChooserOpen(true), []);
  const closeChooser = useCallback(() => setChooserOpen(false), []);

  // Primeira visita (sem preferência salva): o conteúdo NÃO é renderizado
  // antes da escolha — nenhuma variante é presumida silenciosamente e não
  // há flash de texto na versão errada. O modal é a única coisa na tela.
  if (preference === null) {
    return (
      <LanguagePreferenceContext.Provider
        value={{ preference, setPreference, openChooser }}
      >
        <LanguageChooserModal
          preference={null}
          onSelect={setPreference}
          onClose={null}
        />
      </LanguagePreferenceContext.Provider>
    );
  }

  return (
    <LanguagePreferenceContext.Provider
      value={{ preference, setPreference, openChooser }}
    >
      {children}
      {chooserOpen && (
        <LanguageChooserModal
          preference={preference}
          onSelect={setPreference}
          onClose={preference !== null ? closeChooser : null}
        />
      )}
    </LanguagePreferenceContext.Provider>
  );
}
