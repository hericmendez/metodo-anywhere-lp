import { Route, Routes } from "react-router-dom";

import { routes } from "@/config/site";
import { LandingPage } from "@/features/landing/LandingPage";
import { PartnerWizardPage } from "@/features/partner-wizard/components/PartnerWizardPage";

/**
 * Rota `/`: landing page institucional (Fase 2, com agenda da Fase 3).
 * Rota `/seja-parceiro`: Wizard de parceiros (Fase 4).
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route path={routes.home} element={<LandingPage />} />
      <Route path={routes.partnerWizard} element={<PartnerWizardPage />} />
      <Route path="*" element={<LandingPage />} />
    </Routes>
  );
}
