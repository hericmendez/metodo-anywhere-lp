# Architecture — Método Anywhere

> **Atualização (preparação para produção):** a agenda não usa mais
> Google Sheets/Apps Script/proxy — é o JSON local versionado
> `src/data/events.json`; blog e vagas são HTML estático em
> `src/content/`. Ver decisão D-014 em `docs/DECISIONS.md` e
> `docs/CONTENT_GUIDE.md`. O restante deste documento segue válido
> onde não conflitar com isso.

## 1. Diretrizes

A aplicação é uma React SPA. A arquitetura deve permanecer pequena e explícita: o site é predominantemente informativo, e as duas funcionalidades interativas são a agenda e o Wizard.

Não criar backend tradicional ou banco de dados: o conteúdo público é estático e versionado no repositório (blog/vagas em HTML, agenda em JSON local), e as interações (Wizard e inscrições) apenas montam mensagens para o WhatsApp.

## 2. Stack-base

- Vite.
- React.
- TypeScript com `strict` habilitado.
- Tailwind CSS, se compatível com o projeto existente.
- Zod para validar respostas externas e dados do formulário.
- Lucide React para ícones, com uso moderado.
- React Router para a rota `/seja-parceiro`, caso o projeto use navegação por rotas.
- Biblioteca de testes compatível com a configuração existente (por exemplo Vitest e Testing Library).

Não instalar todos os itens automaticamente. Primeiro inspecionar o repositório e justificar cada dependência.

## 3. Visão de alto nível

```text
Browser (SPA 100% estática, sem backend)
  |
  +-- Landing Page
  |     +-- Seções institucionais
  |     +-- CTAs (comunidade via VITE_COMMUNITY_URL)
  |     +-- Agenda (próximos 30 dias)
  |
  +-- /eventos
  |     +-- EventsCalendar lê src/data/events.json (validado com Zod)
  |     +-- Inscrição por evento via WhatsApp (mensagem montada no cliente)
  |
  +-- /blog e /blog/:slug
  |     +-- Artigos HTML em src/content/blog (registry + metadados Zod)
  |
  +-- /vagas e /vagas/:slug
  |     +-- Oportunidades HTML em src/content/jobs (registry + metadados Zod)
  |
  +-- /seja-parceiro
        +-- PartnerWizard
                +-- Estado local do formulário
                +-- Validação por etapa
                +-- Resumo
                +-- WhatsApp Click to Chat
```

## 4. Decisão da integração da agenda (arquitetura vigente)

### Fonte e publicação dos dados

A fonte dos eventos é o arquivo versionado `src/data/events.json`, com o
contrato validado em runtime pelo esquema Zod de
`shared/events-contract.ts` (`publicEventSchema`). Adicionar ou alterar
um evento exige apenas editar esse arquivo e publicar uma nova versão
(build) — sem planilha, Apps Script, proxy server-side ou qualquer
serviço externo. Ver `docs/CONTENT_GUIDE.md` (§4) para o formato.

### Camada de leitura

Não há endpoint HTTP: `src/features/calendar/services/events-service.ts`
importa o JSON local, valida com Zod, filtra a janela civil pedida
(`from`/`to` inclusivos, exatamente 30 dias) e ordena por data/horário.
Payload inválido produz o estado de erro da UI (com retry), sem dados
substitutos. Blog e vagas seguem o mesmo princípio estático: arquivos
HTML em `src/content/{blog,jobs}/` descobertos por `import.meta.glob`,
metadados validados com Zod no registry e HTML sanitizado com DOMPurify
antes da renderização.

### Limites

- Agenda pública somente leitura; não há autenticação nem escrita.
- Somente campos públicos do contrato entram no JSON versionado.
- Inscrições em eventos não são persistidas: o formulário monta a
  mensagem e abre o Click to Chat do WhatsApp para envio manual.
- Não incluir notas internas ou contatos privados no JSON público.

> **Histórico (superseded):** uma arquitetura anterior previa Google
> Sheets como interface de edição, com Google Apps Script publicando os
> dados e um proxy server-side `/api/events`. Foi substituída pela
> decisão D-014 (`docs/DECISIONS.md`) antes da produção; os arquivos
> dessa integração foram removidos do repositório.

## 5. Contrato de dados da agenda (sem API)

Sem endpoint: o "contrato" é o arquivo `src/data/events.json`
(`{ timeZone: "America/Sao_Paulo", events: [...] }`) validado por
`publicEventSchema` em `shared/events-contract.ts` — formato e regras
em `DATA_CONTRACTS.md` (§2–§3). A janela exibida é exatamente manter
30 dias civis inclusivos a partir de hoje (fuso de negócio), calculada
no cliente; eventos fora dela são filtrados pelo serviço local.

## 6. Data, hora e fuso

Fuso de negócio: `America/Sao_Paulo`.

`date` é uma data civil (`YYYY-MM-DD`), não um instante UTC. Não converter a string diretamente com `new Date('YYYY-MM-DD')` sem controlar a semântica, pois isso pode deslocar o dia conforme o fuso.

Criar utilitários centralizados para:

- obter a data atual no fuso de negócio;
- somar dias mantendo a data civil;
- gerar os 30 dias inclusivos;
- calcular o início da semana;
- montar a grade de sete colunas;
- agrupar eventos por data;
- ordenar eventos por horário.

Manter início de semana na segunda-feira como padrão `pt-BR`, salvo validação contrária. Essa escolha deve ser centralizada, não espalhada pelos componentes.

## 7. Organização de código sugerida

```text
src/
  app/
    App.tsx
    routes.tsx
  components/
    layout/
    sections/
    ui/
  features/
    calendar/
      components/
        EventsCalendar.tsx
        CalendarHeader.tsx
        CalendarGrid.tsx
        CalendarDay.tsx
        EventIndicator.tsx
        SelectedDayPanel.tsx
        EventCard.tsx
        CalendarStates.tsx
      hooks/
      lib/
        calendar-date.ts
        group-events.ts
      schemas/
      services/
      types/
    partner-wizard/
      components/
      hooks/
      lib/
      schemas/
      types/
  config/
  styles/
  lib/
```

Ajustar conforme o projeto real. Não criar uma hierarquia excessivamente profunda se o código final for pequeno.

## 8. Estado de UI

### Calendário

O estado mínimo esperado:

- `events`: eventos validados para a janela atual.
- `selectedDate`: data selecionada pelo clique/toque/teclado.
- `previewDate`: data temporariamente pré-visualizada por hover/foco no desktop, se implementado.
- `status`: `loading | success | empty | error` ou estado derivado equivalente.
- `lastUpdated`: momento da resposta bem-sucedida.

O painel de detalhes apresenta `previewDate` quando existir uma pré-visualização ativa; caso contrário, apresenta `selectedDate`. Ao sair do hover, volta à data selecionada.

Não fazer hover alterar definitivamente a seleção. Em dispositivos sem hover, o toque seleciona diretamente.

### Wizard

Manter o formulário no estado local do fluxo. Não persistir respostas no servidor. A persistência entre atualizações da página não é necessária no MVP; se for adicionada, deve ser temporária, explicitada e avaliada quanto à privacidade.

## 9. Configuração

Centralizar:

- links oficiais;
- telefone do WhatsApp;
- parâmetros de atualização/cache;
- fuso horário;
- início da semana;
- textos e metadados.

Não repetir telefone ou links em componentes. Não preencher valores não confirmados com dados inventados.

As variáveis `VITE_*` são públicas. Nunca armazenar nelas senhas, tokens ou chaves privadas. Nesta implementação não há variáveis de servidor nem segredos: apenas `VITE_COMMUNITY_URL` e `VITE_CLIENT_WHATSAPP` (ver `.env.example`).

## 10. Segurança e privacidade

- Validar com Zod todo dado recebido do JSON local e os metadados do conteúdo estático.
- Sanitizar/validar URLs e aceitar apenas HTTPS para links externos, salvo exceção explicitamente justificada.
- Renderizar o HTML de artigos/vagas somente após sanitização com DOMPurify (allowlist editorial); arquivos com metadados inválidos falham explicitamente no build/testes — nunca são ignorados silenciosamente.
- Tratar textos do JSON de eventos como texto simples.
- Não registrar dados pessoais do Wizard em logs ou analytics.
- Não guardar o conteúdo do Wizard em localStorage por padrão.
- Encaminhar dados ao WhatsApp somente após ação explícita do usuário e consentimento apresentado.
- Não automatizar sessões, endpoints privados ou interface do WhatsApp Web.
- Aplicar `noopener`/`noreferrer` em novas janelas.

## 11. Acessibilidade

- Semântica HTML correta.
- Botões reais para selecionar dias.
- Nomes acessíveis como “15 de janeiro, 2 eventos”.
- Dia selecionado anunciado com estado semântico (`aria-pressed` ou padrão equivalente).
- Foco visível e ordem de teclado previsível.
- Hover nunca como interação exclusiva.
- Não depender apenas de cor para indicar eventos/seleção.
- Mensagens de carregamento e erro anunciadas quando necessário.
- Wizard com labels, instruções e erros associados aos campos.
- Foco gerenciado ao avançar de etapa sem surpreender o usuário.

## 12. Performance

- Os eventos são locais e síncronos (JSON versionado no bundle): não há polling nem revalidação de rede; a classificação temporal é recalculada a cada minuto e ao retornar à aba.
- Evitar polling agressivo em qualquer integração futura.
- Evitar bibliotecas grandes para gerar uma grade simples de 30 dias.
- Otimizar imagens e carregar imagens secundárias sob demanda.
- Evitar shifts de layout na agenda e no Wizard.

## 13. Testes e qualidade

Cobertura mínima:

- utilitários de data civil e virada de mês/ano;
- janela inclusiva de 30 dias;
- alinhamento segunda-feira-primeiro;
- grade com cinco ou seis linhas conforme necessário;
- agrupamento e ordenação de eventos;
- estados de API;
- interação de selecionar e pré-visualizar;
- teclado e responsividade;
- fluxo integral do Wizard;
- codificação e construção do link WhatsApp.

Antes de concluir cada fase, executar typecheck, lint, testes disponíveis e build de produção. Reportar comandos e resultados reais.
