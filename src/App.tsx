import { BrowserRouter } from "react-router-dom";

import { AppRoutes } from "@/app/routes";
import { LanguagePreferenceProvider } from "@/i18n/LanguagePreference";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

export function App() {
  return (
    <BrowserRouter>
      <LanguagePreferenceProvider>
        <div className="flex min-h-svh flex-col bg-linho text-espresso">
          <a
            href="#conteudo"
            className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-espresso focus:px-5 focus:py-3 focus:text-linho"
          >
            Ir para o conteúdo
          </a>
          <Header />
          <main id="conteudo" className="flex-1">
            <AppRoutes />
          </main>
          <Footer />
        </div>
      </LanguagePreferenceProvider>
    </BrowserRouter>
  );
}
