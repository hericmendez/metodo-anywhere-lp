# Decision Log — Método Anywhere

Registro das decisões de produto e arquitetura estabelecidas até a preparação desta documentação.

## D-001 — Aplicação como React SPA

**Status:** decidido pelo responsável.  
**Decisão:** desenvolver a interface como React SPA, com Vite e TypeScript.  
**Motivo:** escopo predominantemente institucional, com poucas áreas interativas.  
**Consequência:** garantir fallback de rotas para `/seja-parceiro` e avaliar a necessidade de uma função serverless separada para a API da agenda.

## D-002 — Administração da agenda por Google Sheets

**Status:** direção aprovada; prova técnica pendente.  
**Decisão:** Google Sheets será a interface de manutenção dos eventos, para que uma pessoa não técnica possa adicionar, editar, publicar e cancelar encontros sem alterar o código.  
**Publicação:** Google Apps Script como camada de leitura; proxy server-side preferido se o provedor oferecer suporte adequado.  
**Consequência:** documentar cabeçalhos, validação, permissões, publicação e operação em `GOOGLE_SHEETS_SETUP.md`.

## D-003 — Calendário interativo de 30 dias

**Status:** aprovado.  
**Decisão:** exibir uma janela móvel dos próximos 30 dias, incluindo hoje, em grade de sete colunas. Não usar lista de cards como apresentação principal da agenda.  
**Interação:** dias com eventos possuem marcadores; selecionar um dia exibe seus eventos no painel de detalhes. Hover pode pré-visualizar no desktop, mas não é obrigatório.  
**Layout:** painel à direita no desktop e abaixo da grade no mobile.  
**Mobile:** sem rolagem horizontal, alvos de toque confortáveis e grade usando quase toda a largura disponível.  
**Consequência:** seguir `CALENDAR_UX_SPEC.md`.

## D-004 — Wizard próprio para captação de parceiros

**Status:** direção aprovada.  
**Decisão:** construir Wizard em React com cinco etapas: Sobre você; Contato e presença profissional; Proposta; Modelo de parceria e disponibilidade; Revisão e encaminhamento.  
**Consequência:** não usar formulário externo no MVP; preservar respostas ao voltar e validar por etapa.

## D-005 — WhatsApp via Click to Chat

**Status:** aprovado como mecanismo.  
**Decisão:** montar mensagem localmente e abrir `https://wa.me/` com texto codificado. O visitante precisa revisar e enviar manualmente.  
**Não permitido:** automação do WhatsApp Web, endpoints privados ou envio não oficial.  
**Consequência:** oferecer ação para copiar a mensagem como fallback e nunca declarar que ela foi enviada.

## D-006 — Preços não publicados até confirmação

**Status:** decidido como padrão seguro.  
**Decisão:** não exibir valores comerciais no MVP enquanto a Thaíssa não confirmar que continuam vigentes e deseja divulgá-los.  
**Contexto:** o PDF de parceiros contém tabela de valores; eles permanecem registrados na documentação de produto como informação de referência.

## D-007 — Mobile-first

**Status:** aprovado.  
**Decisão:** projetar e testar primeiro em telas pequenas. Isso é especialmente importante para o calendário, cujas sete colunas devem continuar fáceis de tocar sem overflow horizontal.  
**Consequência:** não tratar responsividade como etapa final de adaptação.

## D-008 — Provedor de hospedagem em aberto

**Status:** pendente.  
**Decisão:** não acoplar a arquitetura a um provedor antes da escolha.  
**Consequência:** avaliar suporte a SPA, fallback de rotas, funções serverless, variáveis privadas, custo e facilidade de manutenção.

## D-009 — Início da semana

**Status:** padrão proposto, confirmar no protótipo.  
**Decisão inicial:** segunda-feira primeiro, seguindo convenção usual de calendário `pt-BR`.  
**Consequência:** manter essa configuração centralizada para alteração simples, caso a Thaíssa prefira domingo primeiro.

## D-010 — Rota própria do Wizard

**Status:** proposta consolidada na documentação, validar durante wireframe visual.  
**Decisão:** usar `/seja-parceiro` para oferecer espaço adequado e permitir acesso direto.  
**Consequência:** configurar fallback da SPA no provedor.

## D-011 — Fundação técnica (Fase 1)

**Status:** implementado na Fase 1.
**Decisão:** scaffold Vite + React 19 + TypeScript strict na raiz do repositório, com pnpm, Tailwind CSS v4 (via plugin Vite), React Router, Lucide React, Zod, ESLint (flat config), Prettier, Vitest + Testing Library + jest-dom + axe-core (via `vitest-axe`). Sem Framer Motion, sem biblioteca de estado global, sem biblioteca de datas e sem Playwright nesta fase.
**Versões relevantes instaladas:** React 19.3.x, Vite 8.4.x, TypeScript 5.9.3 (a linha 7.x é incompatível com o `typescript-eslint` atual — verificado com `pnpm peers check`), Tailwind CSS 4.3.x, React Router 7.18.x.
**Motivo:** fundação mínima e validada, preferindo CSS transitions a uma biblioteca de animação sem necessidade concreta.
**Consequência:** as pastas `src/features/calendar` e `src/features/partner-wizard` serão criadas quando as respectivas fases começarem; nenhum diretório vazio é versionado.

## D-012 — Telefone do WhatsApp via variável pública

**Status:** implementado na Fase 1; fonte atualizada pela correção B1 (auditoria pré-commit) — ver D-014.
**Decisão:** o telefone público do WhatsApp é lido de `VITE_CLIENT_WHATSAPP` (`.env.local`, fora do Git), normalizado para dígitos e validado (55 + DDD + número) por `src/config/env.ts` com Zod. Ausente/inválido ⇒ nenhum link `wa.me` é gerado. (A variável legada `VITE_WHATSAPP_PHONE` não é mais lida.)
**Consequência:** nenhum número dos PDFs é copiado para código ou repositório.

## D-013 — Wizard de parceiros implementado (Fase 4)

**Status:** implementado na Fase 4; textos de consentimento provisórios.
**Decisão:** estado local em React (sem persistência), validação Zod por etapa + schema completo na revisão, dois consentimentos explícitos não pré-marcados antes de gerar mensagem/link, Click to Chat via `src/config/env.ts` e botão "Copiar mensagem" com feedback acessível. Listas (links/temas) via textarea um-por-linha.
**Consequência:** sem telefone configurado o envio fica indisponível na UI (cópia continua); textos de privacidade/regras aguardam aprovação final da Thaíssa para publicação.

## D-014 — Conteúdo 100% estático e versionado (supersede D-002)

**Status:** implementado na preparação para produção (01/01/2027).
**Decisão:** sem Google Sheets/Apps Script/API externa ou backend. Eventos vivem em `src/data/events.json` (validado com Zod pelo contrato de `shared/events-contract.ts`); artigos do blog e vagas do portal são arquivos HTML em `src/content/{blog,jobs}/` descobertos por `import.meta.glob("?raw")` com metadados em comentário no topo do arquivo e HTML sanitizado por lista de permissão. Telefone público via `VITE_CLIENT_WHATSAPP` e link da comunidade via `VITE_COMMUNITY_URL` (ambas públicas, centralizadas em `src/config/env.ts`). Inscrição em eventos usa o mesmo Click to Chat do Wizard, sem armazenamento.
**Consequência:** publicar conteúdo = editar arquivo versionado + novo build. O painel administrativo existente não foi alterado. Ver `docs/CONTENT_GUIDE.md`.
