# Data Contracts — Método Anywhere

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
  registrationUrl?: string | null;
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
- O frontend não deve renderizar HTML recebido da planilha.

## 3. Linha da planilha

A aba `Eventos` usa os cabeçalhos exatos:

| Coluna | Tipo esperado | Obrigatório |
|---|---|---|
| `id` | texto | Sim |
| `data` | `YYYY-MM-DD` | Sim |
| `hora_inicio` | `HH:mm` | Sim |
| `hora_fim` | `HH:mm` | Sim |
| `titulo` | texto | Sim |
| `tema` | texto | Sim |
| `descricao` | texto | Não |
| `especialista` | texto | Sim |
| `especialista_descricao` | texto | Não |
| `modalidade` | `online` ou `presencial` | Sim |
| `link_participacao` | URL HTTPS | Não |
| `link_inscricao` | URL HTTPS | Não |
| `status` | `publicado`, `rascunho` ou `cancelado` | Sim |

O mapeamento da planilha para `PublicEvent` deve ocorrer na camada de publicação, não nos componentes React.

## 4. API de eventos

### Requisição

```http
GET /api/events?from=2027-01-10&to=2027-02-08
Accept: application/json
```

Datas acima são ilustrativas. O frontend calcula a janela atual no fuso configurado.

### Resposta de sucesso

```json
{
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
      "participationUrl": null,
      "registrationUrl": null
    }
  ],
  "updatedAt": "2027-01-10T12:00:00-03:00",
  "timeZone": "America/Sao_Paulo",
  "range": {
    "from": "2027-01-10",
    "to": "2027-02-08"
  }
}
```

Os conteúdos são exemplos de estrutura, não eventos reais.

### Resposta de erro

```json
{
  "error": {
    "code": "EVENT_SOURCE_UNAVAILABLE",
    "message": "Não foi possível consultar a agenda."
  }
}
```

Não retornar stack traces, credenciais, planilha inteira ou informações internas ao cliente.

### Regras da API

- `from` e `to` são obrigatórios e devem ser datas ISO válidas.
- `from` deve ser anterior ou igual a `to`.
- O range aceito deve ser limitado (30 dias solicitado pelo frontend, tolerância máxima de 31 dias se necessária para validação inclusiva).
- Retornar somente eventos com `status=publicado`.
- Filtrar eventos fora do intervalo solicitado.
- Ordenar por data e horário.
- Ignorar ou reportar internamente linhas inválidas sem interromper toda a resposta, conforme decisão de observabilidade.
- Não retornar campos privados ou status interno.

## 5. Esquema Zod ilustrativo

```ts
import { z } from "zod";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export const publicEventSchema = z.object({
  id: z.string().min(1),
  date: z.string().regex(datePattern),
  startTime: z.string().regex(timePattern),
  endTime: z.string().regex(timePattern),
  title: z.string().min(1),
  topic: z.string().min(1),
  description: z.string().nullable().optional(),
  speaker: z.string().min(1),
  speakerDescription: z.string().nullable().optional(),
  modality: z.enum(["online", "presencial"]),
  participationUrl: z.string().url().nullable().optional(),
  registrationUrl: z.string().url().nullable().optional(),
});

export const eventsResponseSchema = z.object({
  events: z.array(publicEventSchema),
  updatedAt: z.string().datetime({ offset: true }),
  timeZone: z.literal("America/Sao_Paulo"),
  range: z.object({
    from: z.string().regex(datePattern),
    to: z.string().regex(datePattern),
  }),
});
```

O schema acima é referência. O agente deve ajustar a validação de URL para exigir HTTPS e validar datas reais, não apenas o formato textual.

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

Deve permanecer server-side:

- URL operacional do Apps Script, se o proxy for implementado;
- credenciais e tokens, caso uma integração futura realmente exija.

Nunca usar prefixo `VITE_` para segredos.

## 9. Códigos de erro do endpoint (Fase 3)

| HTTP | `error.code` | Quando |
|---|---|---|
| 400 | `INVALID_RANGE` | `from`/`to` ausentes, malformados, inexistentes, invertidos ou intervalo > 31 dias |
| 502 | `EVENT_SOURCE_UNAVAILABLE` | Apps Script inacessível, sem configuração server-side ou erro interno da fonte |
| 502 | `EVENT_SOURCE_INVALID_RESPONSE` | Resposta da fonte fora do contrato público |
| 500 | `INTERNAL_ERROR` | Falha inesperada do proxy (sem detalhes internos na resposta) |

Estados temporais derivados no cliente (não fazem parte do contrato):
`upcoming`, `ongoing` ("Acontecendo agora"), `ended` (oculto no painel).
A classificação usa a data+hora civis de `America/Sao_Paulo` no momento da
exibição e é recalculada a cada minuto/retorno à aba, sem nova consulta.
