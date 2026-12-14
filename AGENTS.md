# AGENTS.md — Método Anywhere

> Instruções de produto, arquitetura e execução para agentes de desenvolvimento.  
> Projeto: landing page, calendário público de eventos e captação de parceiros.  
> Idioma: português brasileiro (`pt-BR`).  
> Stack-base: React + TypeScript + Vite.  
> Status: especificação inicial; decisões pendentes estão identificadas como pendências.

## 1. Missão do agente

Construir uma aplicação web mobile-first para o Método Anywhere, criado por Thaíssa Ribeiro. O produto deve apresentar o projeto, encaminhar interessados à comunidade gratuita, publicar uma agenda dinâmica dos próximos 30 dias e receber propostas de especialistas interessados em parceria.

A experiência deve ser profissional, acolhedora, acessível, rápida e simples de manter. A agenda será administrada por uma pessoa não técnica através de Google Sheets. O Wizard será implementado na própria aplicação e encaminhará uma mensagem preparada para o WhatsApp da Thaíssa, cujo envio será confirmado manualmente pelo visitante.

## 2. Fontes de verdade e ordem de leitura

Antes de planejar ou modificar o projeto:

1. Leia este arquivo integralmente.
2. Leia os documentos de `docs/` relevantes para a tarefa.
3. Leia os PDFs fornecidos pela cliente, mantidos **somente localmente** em `docs/user/` (pasta ignorada pelo Git — não versionar):
   - `Método Anywhere - Boas-vindas (Homens).pdf`
   - `Método Anywhere - Boas-vindas (Mulheres).pdf`
   - `Manual de Marca - Thaissa Ribeiro.pdf`
   - `Método Anywhere - Parceiros.pdf`
4. Inspecione o repositório e suas configurações antes de propor mudanças.
5. Consulte `docs/DECISIONS.md` para decisões já tomadas.

Os PDFs são fontes de conteúdo e identidade, mas podem conter informações comerciais desatualizadas. Não trate automaticamente preços, horários, telefone, links, redes sociais ou disponibilidade como atuais. Use `docs/CONTENT_CHECKLIST.md` para confirmar o que ainda precisa de validação.

Em caso de conflito entre documentos, código e informações comerciais, registre o conflito e peça validação. Não reconcilie silenciosamente.

## 3. Regras de execução

- Trabalhe por fases do roadmap; não implemente todas as funcionalidades de uma vez.
- Antes de codificar, apresente auditoria do repositório, dúvidas críticas e plano da fase.
- Não invente eventos, especialistas, depoimentos, resultados, números, preços, disponibilidade ou links.
- Não publique nem faça deploy sem autorização explícita.
- Não altere serviços remotos, planilhas reais ou configurações de produção sem autorização.
- Não adicione banco de dados, autenticação, CRM, CMS ou painel administrativo ao MVP.
- Não adicione dependências sem explicar a necessidade e o custo de manutenção.
- Prefira soluções simples, tipadas, testáveis e documentadas.
- Não exponha credenciais em código cliente, no repositório ou em variáveis `VITE_*`.
- Não declare uma tarefa concluída sem executar e relatar as verificações pertinentes.
- Não trate a abertura do WhatsApp como envio concluído.
- Não use endpoints privados ou automação não oficial do WhatsApp Web.
- Preserve alterações preexistentes do usuário. Não sobrescreva arquivos sem inspecioná-los.

## 4. Decisões de produto já estabelecidas

### 4.1. Aplicação

- React SPA com TypeScript e Vite.
- Interface em português brasileiro.
- Estratégia mobile-first.
- Landing page institucional com CTA principal para a comunidade gratuita.
- CTA secundário para especialistas interessados em parceria.
- Wizard de parceiros em fluxo próprio, com etapas, revisão e encaminhamento ao WhatsApp.

### 4.2. Calendário

- A agenda é um calendário interativo, não uma lista de cards como visualização primária.
- Exibe uma janela móvel dos próximos 30 dias, incluindo a data atual.
- Grade de sete colunas, alinhada aos dias da semana.
- Os dias com eventos recebem indicador visual discreto; não colocar títulos de eventos dentro das células.
- A seleção de uma data atualiza o painel de detalhes.
- Desktop: calendário à esquerda e detalhes à direita.
- Mobile: calendário primeiro e detalhes imediatamente abaixo.
- Hover no desktop pode pré-visualizar os detalhes; hover nunca será requisito para descobrir ou acessar um evento.
- Toque, clique, teclado e tecnologias assistivas devem permitir a mesma seleção.
- Alvos de toque devem buscar pelo menos 44 × 44 CSS px. A grade deve usar praticamente toda a largura disponível no mobile, sem rolagem horizontal.
- Não usar popover como única forma de exibir detalhes.
- O painel lista todos os eventos do dia selecionado em ordem de horário.
- A agenda deve continuar funcional e apresentar estados próprios quando não houver eventos ou quando a API falhar.
- Não implementar navegação ilimitada por meses no MVP.

### 4.3. Fonte dos eventos

- Google Sheets será a interface de manutenção para Thaíssa.
- Google Apps Script será a camada de publicação dos dados da planilha.
- Uma rota de leitura `/api/events` poderá atuar como proxy/cache server-side, conforme o resultado de um teste técnico inicial e o provedor de hospedagem escolhido.
- A fonte pública deve retornar somente campos autorizados.
- Alterar a planilha não deve exigir novo deploy da SPA.

### 4.4. Wizard de parceiros

Fluxo aprovado em cinco etapas:

1. Sobre você.
2. Contato e presença profissional.
3. O que gostaria de ensinar / proposta.
4. Modelo de parceria e disponibilidade.
5. Revisão e encaminhamento.

- O visitante pode voltar e editar respostas.
- A validação acontece antes de avançar.
- A tela final apresenta resumo editável.
- O modelo de parceria admite: gratuita, paga ou desejo de conversar antes.
- Valores comerciais não devem ser publicados no Wizard ou na landing page até confirmação expressa da Thaíssa.
- A aplicação monta uma mensagem organizada e abre o Click to Chat oficial do WhatsApp.
- O usuário precisa revisar e enviar manualmente a mensagem.
- Deve existir alternativa de copiar a mensagem caso a abertura do WhatsApp falhe.
- Não armazenar respostas no servidor no MVP.

## 5. Identidade de marca

Seguir o `Manual de Marca - Thaissa Ribeiro.pdf`:

- Conceito: “Corporativa chic, com calor humano”.
- Títulos: Cormorant Garamond.
- Texto: Roboto Semi Condensed.
- Paleta conceitual: Linho, Areia, Latte, Café, Espresso, Girassol e Cereja. Consultar o manual para os valores oficiais; não inventar HEX.
- Girassol como assinatura visual; arcos, linhas finas e selos podem apoiar a composição.
- Priorizar fotografias reais e autorizadas da Thaíssa.
- Glassmorphism apenas como detalhe discreto, nunca como linguagem dominante.
- Evitar estética genérica de SaaS, excesso de blur, fundos saturados e visual de anúncio de vagas.
- Animações discretas, sem bloquear leitura, com respeito a `prefers-reduced-motion`.

## 6. Escopo do MVP

Incluído:

- Landing page institucional.
- Seções de apresentação, comunidade, método, segurança e transparência.
- Calendário interativo de 30 dias.
- Integração de leitura com Google Sheets/Apps Script.
- Wizard de parceiros de cinco etapas.
- Geração de mensagem e encaminhamento manual ao WhatsApp.
- Responsividade, acessibilidade, SEO básico, testes e documentação de operação.

Fora do escopo sem aprovação:

- Login, autenticação e área de membros.
- Banco de dados.
- Painel administrativo próprio.
- Inscrições com gestão de capacidade ou reservas.
- Pagamentos e contratação online.
- WhatsApp Business API, bots ou disparos automáticos.
- CRM, chat, notificações ou sincronização bidirecional com Google Calendar.
- CMS complexo.

## 7. Arquitetura e organização

Adote a arquitetura descrita em `docs/ARCHITECTURE.md`. A estrutura é uma orientação, não uma exigência para criar arquivos vazios. Mantenha separação clara entre:

- UI e componentes de apresentação.
- Lógica do calendário e manipulação de datas.
- Serviço de consulta de eventos.
- Tipos e validação de dados externos.
- Estado e validação do Wizard.
- Construção da mensagem do WhatsApp.
- Configuração de links e conteúdo.

Evite estado global se estado local/contextual resolver. Evite abstrações prematuras.

## 8. Qualidade e testes

Consulte os detalhes em `docs/ARCHITECTURE.md`, `docs/CALENDAR_UX_SPEC.md`, `docs/DATA_CONTRACTS.md` e `docs/PARTNER_WIZARD.md`.

No mínimo, cobrir:

- Datas em virada de mês/ano e fuso `America/Sao_Paulo`.
- Janela exata de 30 dias e grade de 7 colunas.
- Eventos no mesmo dia e ordenação por horário.
- Datas sem eventos, erro e carregamento da agenda.
- Navegação do Wizard, retorno entre etapas, validação e preservação dos dados.
- Construção e codificação da mensagem do WhatsApp.
- Mobile com viewport estreita, sem rolagem horizontal.
- Navegação por teclado e foco visível.

## 9. Roadmap obrigatório

1. **Discovery e auditoria:** inspecionar PDFs, repositório, materiais, links e pendências. Apresentar wireframe e perguntas críticas.
2. **Fundação:** configurar Vite/React/TypeScript, estilos, tokens, qualidade e estrutura.
3. **Landing page:** implementar as seções institucionais e CTAs.
4. **Calendário:** provar a integração planilha → Apps Script → API; implementar grade e painel responsivos; documentar a operação para Thaíssa.
5. **Wizard:** implementar as cinco etapas, validação, resumo e Click to Chat.
6. **Refinamento:** acessibilidade, responsividade, SEO, performance, conteúdo e testes.
7. **Publicação:** somente após autorização, configurar ambiente e validar produção.

Não avance de fase com bloqueadores conhecidos sem reportá-los.

## 10. Definition of Done

Uma entrega está concluída quando:

- [ ] Está dentro do escopo e respeita decisões registradas.
- [ ] Código TypeScript sem erros relevantes.
- [ ] Build de produção passa.
- [ ] Testes pertinentes passam e resultados são reportados.
- [ ] Não há erros relevantes no console.
- [ ] Responsividade foi verificada, especialmente em mobile.
- [ ] Acessibilidade básica foi verificada.
- [ ] Estados de carregamento, vazio e erro estão tratados quando aplicável.
- [ ] Links e integrações foram verificados sem enviar mensagens reais sem autorização.
- [ ] Documentação foi atualizada.
- [ ] Nenhum dado privado ou segredo foi exposto.

Para o calendário, também cumprir todos os critérios de `docs/CALENDAR_UX_SPEC.md`. Para o Wizard, cumprir todos os critérios de `docs/PARTNER_WIZARD.md`.

## 11. Relatório ao concluir uma fase

Sempre informar:

1. O que foi feito.
2. Arquivos criados/alterados.
3. Decisões técnicas tomadas e justificativas.
4. Comandos/testes executados e resultados.
5. Pendências, limitações e riscos.
6. Próxima fase recomendada.

Não afirmar que houve publicação, envio de WhatsApp ou alteração em uma planilha real se isso não ocorreu.
