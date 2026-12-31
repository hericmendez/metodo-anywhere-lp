import { Route, Routes } from "react-router-dom";

import { PublicLayout } from "@/components/layout/PublicLayout";
import { routes } from "@/config/site";
import { BlogArticlePage, BlogListPage } from "@/features/blog/BlogPages";
import { EventsPage } from "@/features/calendar/components/EventsPage";
import { DemoAdminPage } from "@/features/demo-admin/DemoAdminPage";
import { LandingPage } from "@/features/landing/LandingPage";
import { JobDetailPage, JobsListPage } from "@/features/jobs/JobsPages";
import { PartnerWizardPage } from "@/features/partner-wizard/components/PartnerWizardPage";

/**
 * Rotas públicas sob `PublicLayout` (header/footer públicos).
 * `/demo-admin` fica FORA desse layout: o painel tem sidebar própria,
 * sem navbar horizontal nem footer públicos (login incluso).
 * O painel administrativo não foi alterado por esta integração.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path={routes.home} element={<LandingPage />} />
        <Route path={routes.partnerWizard} element={<PartnerWizardPage />} />
        <Route path={routes.blog} element={<BlogListPage />} />
        <Route path={routes.blogArticle} element={<BlogArticlePage />} />
        <Route path={routes.jobs} element={<JobsListPage />} />
        <Route path={routes.jobDetail} element={<JobDetailPage />} />
        <Route path={routes.events} element={<EventsPage />} />
        <Route path="*" element={<LandingPage />} />
      </Route>
      <Route path={routes.demoAdmin} element={<DemoAdminPage />} />
    </Routes>
  );
}
