# Método Anywhere — documentação do projeto

Este pacote contém a especificação inicial para desenvolver a landing page, o calendário público de eventos e o Wizard de captação de parceiros.

## Arquivos

- `AGENTS.md`: instruções centrais para o agente de desenvolvimento.
- `docs/PRODUCT_SPEC.md`: objetivos, públicos, conteúdo, escopo e jornadas.
- `docs/ARCHITECTURE.md`: stack, limites arquiteturais, estrutura e qualidade.
- `docs/CALENDAR_UX_SPEC.md`: comportamento e layout do calendário mobile-first.
- `docs/DATA_CONTRACTS.md`: contratos de eventos, API e formulário.
- `docs/CONTENT_GUIDE.md`: como adicionar artigos, vagas e eventos (conteúdo estático versionado).
- `docs/PARTNER_WIZARD.md`: etapas, validação e encaminhamento ao WhatsApp.
- `docs/DEPLOYMENT.md`: requisitos e procedimento de publicação.
- `docs/CONTENT_CHECKLIST.md`: conteúdo, ativos e confirmações necessárias.
- `docs/DECISIONS.md`: decisões de produto e arquitetura registradas.

## Como usar

1. Copie `AGENTS.md` para a raiz do repositório.
2. Copie `docs/` para a raiz do projeto.
3. Mantenha os PDFs de referência da cliente somente localmente em `docs/user/` (pasta ignorada pelo Git), conforme `AGENTS.md`.
4. Peça ao agente para executar primeiro a Fase 0 do roadmap. Não peça implementação antes da auditoria e da resolução dos bloqueadores.

## Estado das decisões

O calendário está definido como uma grade interativa de 30 dias, com painel à direita no desktop e abaixo no mobile. O Wizard de cinco etapas foi aprovado como direção de produto. Telefone, links, preços, regras comerciais atuais, conteúdo final e provedor de hospedagem ainda precisam de confirmação.

Este repositório contém a aplicação preparada para produção: landing page, blog de dicas, portal de vagas, agenda pública e Wizard de parceiros — 100% estática, sem backend, banco de dados ou serviços externos (ver `docs/CONTENT_GUIDE.md`).

---

## Desenvolvimento (Fase 1 — Fundação)

A aplicação foi inicializada na raiz deste projeto: React 19 + TypeScript (strict) + Vite, Tailwind CSS, React Router, Lucide React e Zod. A rota `/` é a landing page (com a seção de agenda), `/eventos` é o calendário público, `/blog` e `/vagas` são os conteúdos estáticos e `/seja-parceiro` é o Wizard de parceiros.

### Pré-requisitos

- Node.js 24.x
- pnpm

### Instalação e execução

```bash
pnpm install
cp .env.example .env.local   # VITE_COMMUNITY_URL e VITE_CLIENT_WHATSAPP (públicas)
pnpm dev                     # http://localhost:5173
```

### Scripts

| Script                              | Descrição                                    |
| ----------------------------------- | -------------------------------------------- |
| `pnpm dev`                          | Servidor de desenvolvimento                  |
| `pnpm build`                        | Typecheck + build de produção (`dist/`)      |
| `pnpm preview`                      | Preview local do build (valida fallback SPA) |
| `pnpm lint`                         | ESLint                                       |
| `pnpm format` / `pnpm format:check` | Prettier                                     |
| `pnpm typecheck`                    | TypeScript strict sem emitir arquivos        |
| `pnpm test` / `pnpm test:watch`     | Vitest (Testing Library + axe-core)          |

### Variáveis de ambiente

- `VITE_COMMUNITY_URL` (pública): link de convite da comunidade gratuita, usado pelos CTAs da landing page.
- `VITE_CLIENT_WHATSAPP` (pública): telefone do WhatsApp da Thaíssa para Click to Chat (`wa.me`) — Wizard de parceiros e inscrições em eventos. Fonte exclusiva (a antiga `VITE_WHATSAPP_PHONE` não é mais lida).
- Variáveis `VITE_*` entram no bundle do frontend e são visíveis aos visitantes — nunca use para segredos. Sem valor válido, nenhum link é gerado e a UI mostra o canal como indisponível (ver `src/config/env.ts`).
- Valores ficam em `.env.local` (ignorado pelo Git) e, em produção, nas variáveis de build do provedor. O modelo versionado é `.env.example`.

### Estrutura geral

```text
src/
  app/          rotas (/, /seja-parceiro, /blog, /vagas, /eventos)
  components/   layout/ (Container, Header, Footer) e ui/ (Button, Card, SectionHeading)
  config/       site.ts, brand.ts (tokens do Manual de Marca), env.ts (variáveis)
  content/      artigos (blog/) e vagas (jobs/) em HTML estático versionado
  data/         events.json (agenda local validada com Zod)
  features/     landing, calendar, blog, jobs, partner-wizard, content
  styles/       tokens.css (HEX oficiais) e globals.css (Tailwind + base)
  test/         setup do Vitest
docs/           especificação técnica e guia de conteúdo
```

Os PDFs de referência e o ZIP da documentação são **materiais locais ignorados pelo Git** (`.gitignore`) e não devem ser versionados.

### Testes

```bash
pnpm test        # rotas, componentes fundamentais e validação de ambiente
pnpm typecheck && pnpm lint && pnpm run build
```

### Conteúdo estático e agenda

Blog (`/blog`), portal de vagas (`/vagas`) e agenda (`/eventos`) são
100% locais e versionados — detalhes, metadados e limitações em
[`docs/CONTENT_GUIDE.md`](docs/CONTENT_GUIDE.md):

- artigos em `src/content/blog/*.html` e vagas em `src/content/jobs/*.html`
  (listagem automática via `import.meta.glob("?raw")`, HTML sanitizado);
- eventos em `src/data/events.json` (Zod, fuso `America/Sao_Paulo`),
  janela móvel de 30 dias na grade interativa;
- inscrição em evento via WhatsApp da cliente (`VITE_CLIENT_WHATSAPP`),
  com o visitante revisando e enviando a mensagem — sem armazenamento.
