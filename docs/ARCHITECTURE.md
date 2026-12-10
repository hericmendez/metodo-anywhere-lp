# Architecture — Método Anywhere

## 1. Diretrizes

A aplicação é uma React SPA. A arquitetura deve permanecer pequena e explícita: o site é predominantemente informativo, e as duas funcionalidades interativas são a agenda e o Wizard.

Não criar backend tradicional ou banco de dados para resolver problemas que Google Sheets, Apps Script e o próprio navegador podem resolver no MVP.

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
Browser
  |
  +-- Landing Page
  |     +-- Seções institucionais
  |     +-- CTAs
  |     +-- EventsCalendar
  |             |
  |             +-- EventsService
  |                     |
  |                     +-- GET /api/events?from=...&to=...
  |                              |
  |                              +-- Função server-side / proxy (se necessária)
  |                                       |
  |                                       +-- Google Apps Script Web App
  |                                                |
  |                                                +-- Google Sheets
  |
  +-- /seja-parceiro
        +-- PartnerWizard
                +-- Estado local do formulário
                +-- Validação por etapa
                +-- Resumo
                +-- WhatsApp Click to Chat
```

## 4. Decisão da integração da agenda

### Fonte de gerenciamento

Google Sheets é a interface de edição. Thaíssa não deve precisar acessar o repositório, editar JSON, abrir o Apps Script ou fazer deploy para atualizar eventos.

### Publicação dos dados

Google Apps Script lê a aba de eventos e fornece JSON público filtrado. A planilha não deve ser publicada com permissão geral de edição.

### Camada intermediária

A rota pública da SPA será `/api/events`. A implementação pode ser:

- uma função serverless do provedor escolhido; ou
- um endpoint equivalente disponibilizado pela plataforma.

A função deve chamar o Apps Script no servidor e responder com JSON normalizado. Isso permite cache, normalização e isolamento do frontend em relação ao formato interno da planilha.

Antes de finalizar a implementação, executar uma prova técnica que verifique:

1. Publicação do Apps Script como Web App.
2. Leitura server-to-server do endpoint.
3. Comportamento de redirecionamentos/respostas do Apps Script.
4. Tratamento de resposta inválida e indisponibilidade.
5. Cache e atualização depois de alteração na planilha.

Não presumir que CORS e redirecionamentos funcionarão em qualquer combinação de navegador e Apps Script. Se a chamada direta do browser for considerada, testá-la explicitamente. A preferência arquitetural é manter a URL do Apps Script fora do bundle público e utilizar um proxy server-side, caso o provedor ofereça funções.

### Limites

- O endpoint é somente leitura.
- Nenhuma rota pública deve permitir alterar a planilha.
- Não há autenticação na agenda pública.
- Somente campos de publicação podem ser retornados.
- Não incluir notas internas ou contatos privados na planilha de publicação.

## 5. Contrato de API

Endpoint: `GET /api/events?from=YYYY-MM-DD&to=YYYY-MM-DD`.

- `from`: início inclusivo.
- `to`: fim inclusivo.
- O frontend solicita exatamente a janela de 30 dias.
- A API valida formato e intervalo, rejeitando ranges excessivos.
- Resposta normalizada definida em `DATA_CONTRACTS.md`.
- Cache sugerido: até 5 minutos, com possibilidade de revalidação manual.

Não usar credenciais de acesso a planilhas no frontend. A URL do Apps Script, se tratada como configuração operacional, deve ser mantida no ambiente server-side quando houver proxy.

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

As variáveis `VITE_*` são públicas. Nunca armazenar nelas senhas, tokens, chaves privadas ou credenciais Google.

## 10. Segurança e privacidade

- Validar com Zod toda resposta recebida de endpoint externo.
- Sanitizar/validar URLs e aceitar apenas HTTPS para links externos, salvo exceção explicitamente justificada.
- Não renderizar conteúdo da planilha como HTML.
- Tratar todos os textos externos como texto simples.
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

- Carregar eventos sob demanda quando a seção se aproxima da viewport, desde que isso não prejudique acessibilidade ou previsibilidade.
- Evitar polling agressivo; intervalo inicial sugerido de cinco minutos e revalidação ao retornar à aba.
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
