/**
 * Configuração pública centralizada do site.
 *
 * SOMENTE valores confirmados devem ser preenchidos aqui. Campos sem
 * confirmação ficam `null` e a UI deve tratar esse estado (não exibir link).
 * Nenhum telefone, preço ou link dos PDFs de referência deve ser copiado
 * para cá sem reconfirmação do responsável pelo projeto.
 */
export const site = {
  name: "Método Anywhere",
  tagline: "O caminho até o seu home office, um passo de cada vez.",
  founder: "Thaíssa Ribeiro",
  founderRole: "Criadora do Método Anywhere",
  /** Link oficial da comunidade — pendente de confirmação. */
  communityUrl: null as string | null,
  /** Instagram oficial — pendente de confirmação. */
  instagramUrl: null as string | null,
  /** Fuso de negócio da agenda (decisão do projeto). */
  businessTimeZone: "America/Sao_Paulo",
} as const;

export const routes = {
  home: "/",
  partnerWizard: "/seja-parceiro",
  // Rotas da DEMONSTRAÇÃO da futura plataforma (branch demo) — dados fictícios.
  blog: "/blog",
  blogArticle: "/blog/:slug",
  jobs: "/vagas",
  jobDetail: "/vagas/:id",
  demoEvents: "/eventos",
  demoAdmin: "/demo-admin",
} as const;
