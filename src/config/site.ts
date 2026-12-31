import { communityUrl } from "./env";

/**
 * Configuração pública centralizada do site.
 *
 * O link da comunidade vem de `VITE_COMMUNITY_URL` (ver `.env.example`) —
 * nunca hardcoded em componentes. Sem a variável, fica `null` e a UI
 * trata esse estado (CTA desabilitado, nenhum link inventado).
 */
export const site = {
  name: "Método Anywhere",
  tagline: "O caminho até o seu home office, um passo de cada vez.",
  founder: "Thaíssa Ribeiro",
  founderRole: "Criadora do Método Anywhere",
  /** Link oficial da comunidade (`VITE_COMMUNITY_URL`), ou `null`. */
  communityUrl,
  /** Instagram oficial — pendente de confirmação. */
  instagramUrl: null as string | null,
  /** Fuso de negócio da agenda (decisão do projeto). */
  businessTimeZone: "America/Sao_Paulo",
} as const;

export const routes = {
  home: "/",
  partnerWizard: "/seja-parceiro",
  blog: "/blog",
  blogArticle: "/blog/:slug",
  jobs: "/vagas",
  jobDetail: "/vagas/:id",
  events: "/eventos",
  demoAdmin: "/demo-admin",
} as const;
