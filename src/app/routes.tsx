import { Route, Routes } from "react-router-dom";

import { routes } from "@/config/site";
import { BlogArticlePage, BlogListPage } from "@/features/blog/BlogPages";
import { DemoAdminPage } from "@/features/demo-admin/DemoAdminPage";
import { DemoEventsPage } from "@/features/demo-events/DemoEventsPage";
import { LandingPage } from "@/features/landing/LandingPage";
import { JobDetailPage, JobsListPage } from "@/features/jobs/JobsPages";
import { PartnerWizardPage } from "@/features/partner-wizard/components/PartnerWizardPage";

/**
 * Rotas públicas: `/` (landing + agenda real) e `/seja-parceiro` (Wizard).
 * Rotas DEMO (branch demo/apresentacao-cliente, dados fictícios):
 * `/blog`, `/blog/:slug`, `/vagas`, `/vagas/:id`, `/eventos`, `/demo-admin`.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route path={routes.home} element={<LandingPage />} />
      <Route path={routes.partnerWizard} element={<PartnerWizardPage />} />
      <Route path={routes.blog} element={<BlogListPage />} />
      <Route path={routes.blogArticle} element={<BlogArticlePage />} />
      <Route path={routes.jobs} element={<JobsListPage />} />
      <Route path={routes.jobDetail} element={<JobDetailPage />} />
      <Route path={routes.demoEvents} element={<DemoEventsPage />} />
      <Route path={routes.demoAdmin} element={<DemoAdminPage />} />
      <Route path="*" element={<LandingPage />} />
    </Routes>
  );
}
