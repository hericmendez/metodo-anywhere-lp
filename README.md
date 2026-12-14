# Método Anywhere — documentação do projeto

Este pacote contém a especificação inicial para desenvolver a landing page, o calendário público de eventos e o Wizard de captação de parceiros.

## Arquivos

- `AGENTS.md`: instruções centrais para o agente de desenvolvimento.
- `docs/PRODUCT_SPEC.md`: objetivos, públicos, conteúdo, escopo e jornadas.
- `docs/ARCHITECTURE.md`: stack, limites arquiteturais, estrutura e qualidade.
- `docs/CALENDAR_UX_SPEC.md`: comportamento e layout do calendário mobile-first.
- `docs/DATA_CONTRACTS.md`: contratos de eventos, API e formulário.
- `docs/GOOGLE_SHEETS_SETUP.md`: modelo da planilha e operação da agenda.
- `docs/PARTNER_WIZARD.md`: etapas, validação e encaminhamento ao WhatsApp.
- `docs/DEPLOYMENT.md`: requisitos e procedimento de publicação.
- `docs/CONTENT_CHECKLIST.md`: conteúdo, ativos e confirmações necessárias.
- `docs/DECISIONS.md`: decisões de produto e arquitetura registradas.
- `scripts/google-apps-script/README.md`: orientação para o script que publicará a planilha.

## Como usar

1. Copie `AGENTS.md` para a raiz do repositório.
2. Copie `docs/` e `scripts/` para a raiz do projeto.
3. Mantenha os PDFs de referência da cliente somente localmente em `docs/user/` (pasta ignorada pelo Git), conforme `AGENTS.md`.
4. Peça ao agente para executar primeiro a Fase 0 do roadmap. Não peça implementação antes da auditoria e da resolução dos bloqueadores.

## Estado das decisões

O calendário está definido como uma grade interativa de 30 dias, com painel à direita no desktop e abaixo no mobile. O Wizard de cinco etapas foi aprovado como direção de produto. Telefone, links, preços, regras comerciais atuais, conteúdo final e provedor de hospedagem ainda precisam de confirmação.

Este repositório contém a aplicação (Fases 1–4 implementadas localmente: landing page, agenda e Wizard), sem credenciais, sem planilha real conectada e sem implantação publicada — a integração externa da agenda ainda aguarda homologação com serviços reais.

---

## Desenvolvimento (Fase 1 — Fundação)

A aplicação foi inicializada na raiz deste projeto: React 19 + TypeScript (strict) + Vite, Tailwind CSS, React Router, Lucide React e Zod. A rota `/` é a landing page institucional completa (Fase 2, com a agenda da Fase 3) e `/seja-parceiro` é o Wizard de parceiros (Fase 4) — implementações locais, ainda sem homologação externa.

### Pré-requisitos

- Node.js 24.x
- pnpm

### Instalação e execução

```bash
pnpm install
cp .env.example .env.local   # preencha VITE_WHATSAPP_PHONE somente com o número confirmado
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

- `VITE_WHATSAPP_PHONE` (pública): telefone do WhatsApp para links `wa.me`. Variáveis `VITE_*` entram no bundle do frontend — nunca use para segredos. Sem valor válido, a configuração retorna estado `missing`/`invalid` e nenhum link é gerado (ver `src/config/env.ts`).
- Valores reais ficam em `.env.local` (ignorado pelo Git). Nunca versione telefones reais, tokens ou credenciais.

### Estrutura geral

```text
src/
  app/          rotas (/, /seja-parceiro)
  components/   layout/ (Container, Header, Footer) e ui/ (Button, Card, SectionHeading)
  config/       site.ts, brand.ts (tokens do Manual de Marca), env.ts (variáveis)
  styles/       tokens.css (HEX oficiais) e globals.css (Tailwind + base)
  test/         setup do Vitest
docs/           especificação técnica (preservada)
scripts/        Google Apps Script da agenda (Code.gs) e seu harness de testes
```

Os PDFs de referência e o ZIP da documentação são **materiais locais ignorados pelo Git** (`.gitignore`) e não devem ser versionados.

### Testes

```bash
pnpm test        # rotas, componentes fundamentais e validação de ambiente
pnpm typecheck && pnpm lint && pnpm run build
```

### Agenda (Fase 3)

A seção de agenda consome `GET /api/events?from=AAAA-MM-DD&to=AAAA-MM-DD`.
A lógica server-side vive em `server/events/` (portátil para o VPS futuro),
o adaptador de homologação em `api/events.ts` (Vercel) e o cliente em
`src/features/calendar/`. Variáveis **somente servidor**: ver `.env.example`
e o passo a passo em `docs/GOOGLE_SHEETS_SETUP.md` §11. Sem essas variáveis
ou sem `vercel dev`, o endpoint não responde em `vite dev/preview` e a
agenda exibe seu estado de erro com retry — sem dados fictícios.
