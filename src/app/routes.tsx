import { Route, Routes } from "react-router-dom";

import { Container } from "@/components/layout/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { routes, site } from "@/config/site";

/**
 * Páginas placeholder da Fase 1 (fundação).
 * O conteúdo institucional completo chega na Fase 2 e o Wizard na Fase 4.
 * Nenhum texto aqui é conteúdo final de marketing.
 */
function HomePage() {
  return (
    <Container>
      <section
        className="flex flex-col gap-10 py-14 sm:py-20"
        aria-labelledby="home-title"
      >
        <SectionHeading
          eyebrow="Fundação · Fase 1"
          title={<span id="home-title">Método Anywhere</span>}
          description="A estrutura técnica inicial está pronta. As seções institucionais serão implementadas na próxima fase, a partir do conteúdo documentado e confirmado."
        />
        <Card className="max-w-2xl">
          <p className="text-lg">
            {site.tagline} Nesta etapa, apenas a base reutilizável (tokens da
            marca, componentes fundamentais e rotas) foi implementada.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button to={routes.partnerWizard}>
              Conhecer a rota de parceiros
            </Button>
          </div>
        </Card>
      </section>
    </Container>
  );
}

function PartnerWizardPage() {
  return (
    <Container>
      <section
        className="flex flex-col gap-10 py-14 sm:py-20"
        aria-labelledby="wizard-title"
      >
        <SectionHeading
          eyebrow="Fundação · Fase 1"
          title={<span id="wizard-title">Seja parceiro</span>}
          description="O Wizard de captação de parceiros será implementado na Fase 4. Esta rota já existe para validar a navegação e o acesso direto pela URL."
        />
        <Card className="max-w-2xl">
          <p className="text-lg">
            Nenhum formulário está ativo nesta fase. O fluxo de cinco etapas,
            validação e encaminhamento ao WhatsApp serão construídos
            posteriormente.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button to={routes.home} variant="secondary">
              Voltar para a página inicial
            </Button>
          </div>
        </Card>
      </section>
    </Container>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path={routes.home} element={<HomePage />} />
      <Route path={routes.partnerWizard} element={<PartnerWizardPage />} />
      <Route path="*" element={<HomePage />} />
    </Routes>
  );
}
