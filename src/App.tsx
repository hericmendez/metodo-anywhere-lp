import { BrowserRouter } from "react-router-dom";

import { AppRoutes } from "@/app/routes";
import { LanguagePreferenceProvider } from "@/i18n/LanguagePreference";

export function App() {
  return (
    <BrowserRouter>
      <LanguagePreferenceProvider>
        <AppRoutes />
      </LanguagePreferenceProvider>
    </BrowserRouter>
  );
}
