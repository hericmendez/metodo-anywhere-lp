# Data Contracts — Método Anywhere

> **Atualização (preparação para produção):** não há mais API HTTP nem
> leitura de planilha. Os eventos são o arquivo local versionado
> `src/data/events.json`, validado pelo mesmo esquema Zod de
> `shared/events-contract.ts` (campos e convenções abaixo seguem
> válidos). As seções sobre endpoint/proxy estão superseded pela
> decisão D-014 em `docs/DECISIONS.md`; operação em
> `docs/CONTENT_GUIDE.md`.

## 1. Convenções

- Interface e contratos internos em TypeScript.
- API em JSON UTF-8.
- Datas civis: `YYYY-MM-DD`.
- Horários locais: `HH:mm` (24 horas).
- Fuso de negócio: `America/Sao_Paulo`.
- Campos desconhecidos ou opcionais devem ser omitidos ou `null` conforme contrato; não usar strings como `"N/A"` para representar ausência.
- Dados externos devem ser validados em runtime antes de chegar aos componentes.

## 2. Evento público

### Tipo TypeScript sugerido

```ts
export type EventModality = "online" | "presencial";

export interface PublicEvent {
  id: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  title: string;
  topic: string;
  description?: string | null;
  speaker: string;
  speakerDescription?: string | null;
  modality: EventModality;
  participationUrl?: string | null;
}
```

### Regras

- `id` único e estável por ocorrência.
- `date` representa a data local do evento, não timestamp UTC.
- `endTime` deve ser posterior a `startTime` para eventos do mesmo dia; eventos que cruzem meia-noite não fazem parte do MVP sem decisão específica.
- `title`, `topic` e `speaker` são obrigatórios.
- `description` pode ser omitida.
- `modality` aceita apenas `online` ou `presencial`.
- Links devem usar HTTPS e ser validados antes da publicação.
- O frontend não deve renderizar HTML a partir dos dados dos eventos: todo texto do evento é tratado como texto simples.

## 3. Arquivo local de eventos (`src/data/events.json`)

Não há planilha nem API: os eventos são o arquivo versionado
`src/data/events.json`, com a forma abaixo. Adicionar um evento é
editar esse arquivo e publicar uma nova versão.

```json
{
  "timeZone": "America/Sao_Paulo",
  "events": [
    {
      "id": "event-001",
      "date": "2027-01-15",
      "startTime": "19:00",
      "endTime": "20:00",
      "title": "Título publicado pela organização",
      "topic": "Tema do encontro",
      "description": "Descrição pública opcional.",
      "speaker": "Nome do especialista",
      "speakerDescription": "Especialidade opcional",
      "modality": "online",
      "participationUrl": null
    }
  ]
}
```

Os conteúdos são exemplos de estrutura, não eventos reais. O campo
antigo `registrationUrl` foi removido do contrato (correção B4):
inscrições são feitas pelo formulário que monta a mensagem de
WhatsApp; `participationUrl` permanece para o acesso ao encontro.
Não incluir campos privados ou notas internas no arquivo público.

## 4. Leitura local e janela de 30 dias

- Não há requisição HTTP: o serviço local
  (`src/features/calendar/services/events-service.ts`) importa o JSON,
  valida com Zod e filtra a janela civil `[from, to]` inclusiva,
  calculada no cliente a partir de hoje em `America/Sao_Paulo`
  (exatamente 30 dias).
- Eventos fora do intervalo são filtrados; a ordenação é por data e
  horário.
- Payload inválido (campo faltante, data inexistente, horário ou URL
  fora do contrato) produz o estado de erro da agenda com retry — o
  arquivo versionado é coberto por teste, então a falha aparece em
  build/teste, não silenciosamente em produção.

## 5. Esquema Zod vigente

O esquema real é `publicEventSchema` em
`shared/events-contract.ts` (fonte única de verdade): datas civis
`YYYY-MM-DD` com validação de existência real, horários `HH:mm` (24h),
`modality` restrita a `online|presencial` e URLs apenas HTTPS
(`participationUrl` anulável/opcional). Os antigos esquemas de resposta
e erro da API (`eventsResponseSchema`/`eventsErrorSchema`) foram
removidos por não terem consumidores (correção B4).

> **Histórico (superseded):** as seções anteriores deste documento
> descreviam uma aba de planilha (`Eventos`) e a API `GET /api/events`
> servida por proxy sobre Google Apps Script. Substituídas pela
> decisão D-014; a integração foi removida do repositório.

## 6. Formulário de parceiro

```ts
export type PartnershipInterest = "free" | "paid" | "undecided";
export type PreferredFormat = "online" | "in-person" | "both";

export interface PartnerApplication {
  fullName: string;
  profession: string;
  specialty: string;
  whatsapp: string;
  email: string;
  professionalLinks: string[];
  presentation: string;
  proposedTopics: string[];
  relatedExperience?: string; // opcional (etapa 3 do Wizard) — acrescentado na Fase 4
  partnershipInterest: PartnershipInterest;
  preferredFrequency: string;
  availableDays: string[];
  availableTimeRanges: string[];
  preferredFormat: PreferredFormat;
  communityRulesAcknowledged: boolean;
  privacyNoticeAccepted: boolean;
}
```

O formato pode ser ajustado na implementação, mas o agente não deve coletar dados além do necessário para avaliar a proposta.

## 7. Mensagem de WhatsApp

O contrato da mensagem é texto simples, legível e dividido em seções. Não incluir propriedades técnicas, IDs internos, JSON ou dados vazios.

A implementação deve produzir a mensagem a partir de `PartnerApplication`, omitindo campos opcionais vazios e limitando o tamanho de textos para não criar uma mensagem excessivamente longa.

O link final segue o Click to Chat:

`https://wa.me/{phoneDigits}?text={encodedMessage}`

`phoneDigits` deve ser validado como número internacional em dígitos, sem `+`, espaços ou pontuação. O telefone oficial precisa ser confirmado antes da publicação.

## 8. Configuração pública e privada

Pode ficar no bundle cliente:

- nome público do projeto;
- links públicos confirmados;
- número público do WhatsApp;
- configurações visuais não sensíveis.

Não há configuração server-side nesta implementação: nenhuma variável
de servidor, credencial ou token é usada. As únicas variáveis são as
públicas `VITE_COMMUNITY_URL` e `VITE_CLIENT_WHATSAPP` (ver
`.env.example`) — nunca usar prefixo `VITE_` para segredos.

## 9. Erros e estados temporais (sem endpoint)

Não há códigos HTTP de endpoint: dado inválido no JSON local resulta
no estado de erro da UI da agenda (com retry) e falha os testes/build
sobre o arquivo versionado.

Estados temporais derivados no cliente (não fazem parte do contrato):
`upcoming`, `ongoing` ("Acontecendo agora"), `ended` (oculto no painel).
A classificação usa a data+hora civis de `America/Sao_Paulo` no momento da
exibição e é recalculada a cada minuto/retorno à aba, sem nova consulta.
