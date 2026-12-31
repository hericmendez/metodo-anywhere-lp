# Guia de conteúdo estático — Método Anywhere

A aplicação pública é **100% estática**: sem banco de dados, sem CMS e
sem backend. Todo o conteúdo é versionado no repositório e publicado a
cada nova versão (build). Este guia explica como adicionar conteúdo.

## 1. Blog de dicas

- **Onde:** `src/content/blog/<slug>.html` — um arquivo por artigo.
- **URL amigável:** `/blog/<slug>` (o slug é o nome do arquivo sem `.html`).
- **Listagem:** automática, por `import.meta.glob` em
  `src/features/content/content-registry.ts` (mais recentes primeiro).
  Basta adicionar o arquivo e publicar — nenhum registro manual.
- Buscar/filtrar por categoria funciona sobre os metadados abaixo.

### Metadados obrigatórios

No topo de cada arquivo, um bloco de comentário com os campos:

```html
<!--
title: Título do artigo
category: Trabalho remoto
date: 2027-01-15
description: Resumo de uma linha exibido na listagem e no topo do artigo.
-->
<article>
  <p>Corpo do artigo em HTML simples...</p>
</article>
```

- `date` no formato `YYYY-MM-DD`.
- Arquivo sem metadado obrigatório é **ignorado** na listagem (com aviso
  no console em desenvolvimento) em vez de quebrar a página.
- Conteúdo inexistente: slug sem arquivo correspondente mostra a tela
  "Artigo não encontrado" em `/blog/<slug>`.

## 2. Portal de vagas

- **Onde:** `src/content/jobs/<slug>.html` — um arquivo por oportunidade.
- **URL amigável:** `/vagas/<slug>`.
- **Listagem:** automática, igual à do blog, com busca e filtros por
  área, empresa, cargo e data de publicação.

### Metadados obrigatórios

Os mesmos do blog, mais:

```html
<!--
title: Nome da vaga (remoto)
category: Atendimento
date: 2027-01-15
description: Resumo de uma linha.
company: Nome da empresa
role: Cargo
area: Atendimento
modality: Remoto
location: Brasil
status: aberta
deadline: 2027-02-01
applyUrl: https://empresa.com/vagas/123
-->
```

- `status`: `aberta`, `encerrada` ou `expirada`.
- `deadline`: `YYYY-MM-DD`.
- `applyUrl`: opcional; quando presente e a vaga está `aberta`, o botão
  "Candidatar-se" aparece. Sem ele, a página orienta seguir as
  instruções do texto.
- **Atenção:** só publique vagas reais e conferidas. O arquivo
  `exemplo-atendente-remoto.html` é um modelo — substitua-o ou remova-o
  antes de divulgar o portal com oportunidades reais.

## 3. Segurança do HTML publicado

O HTML dos artigos/vagas passa por sanitização
(`src/features/content/sanitize-html.ts`) antes de ser renderizado:
lista de permissão de tags editoriais, remoção de `script`/`style`/
`iframe`/`form`, atributos `on*`, `style` e URLs `javascript:`.
Links externos (`https:`) abrem em nova aba com `noopener noreferrer`.
Mesmo assim, trate o repositório como fonte confiável: só versione
conteúdo revisado.

## 4. Eventos (agenda)

- **Onde:** `src/data/events.json` — editar o arquivo e publicar nova
  versão é o único passo para adicionar/alterar um evento.
- **Formato:** objeto com `timeZone` (`America/Sao_Paulo`) e `events`
  (array). Cada evento segue o contrato em `shared/events-contract.ts`
  (`id`, `date` `YYYY-MM-DD`, `startTime`/`endTime` `HH:mm`, `title`,
  `topic`, `description`, `speaker`, `speakerDescription`, `modality`
  `online|presencial`, `participationUrl`).
- A agenda exibe a janela móvel de 30 dias (incluindo hoje) em
  `America/Sao_Paulo`; eventos fora da janela são filtrados.
- JSON inválido (campo faltando, data inexistente como `2027-02-30`,
  horário inválido) faz a agenda mostrar o estado de erro com retry —
  a página não quebra. Valide antes de publicar (`pnpm test` cobre o
  arquivo versionado).
- Não há persistência de inscrições no JSON nem no site (ver §6).

## 5. Variáveis de ambiente

Definidas em `.env.local` (local, ignorado pelo Git) e no provedor de
hospedagem em produção. Modelo em `.env.example`:

| Variável               | Descrição                                                         |
| ---------------------- | ----------------------------------------------------------------- |
| `VITE_COMMUNITY_URL`   | Link público de convite da comunidade gratuita.                   |
| `VITE_CLIENT_WHATSAPP` | WhatsApp público da Thaíssa (`55`+DDD+número) para Click to Chat. |

Variáveis `VITE_*` são **públicas** (embutidas no bundle) — nunca
coloque segredos nelas. Sem valor válido: o CTA da comunidade fica
desabilitado (nenhum link inventado) e os formulários de WhatsApp
mostram o canal como indisponível. Valores ficam centralizados em
`src/config/env.ts`; componentes não duplicam os valores.

## 6. Inscrições em eventos via WhatsApp

No painel de detalhes do dia (`/eventos`), cada evento futuro/em
andamento tem um formulário com **nome completo** e **e-mail**
(obrigatórios, validados com Zod e mensagens de erro acessíveis).
Ao enviar:

1. A aplicação monta a mensagem com o nome do evento já identificado:
   _"Olá, Thaissa. Tenho interesse em participar do evento […]. Ainda
   tem vaga? / Nome completo: […] / E-mail: […] / Obrigado!"_
2. Abre `https://wa.me/<VITE_CLIENT_WHATSAPP>?text=<mensagem>` com
   `encodeURIComponent`.
3. O visitante **revisa e envia pelo próprio WhatsApp**. A aplicação
   não afirma que a inscrição foi confirmada, não armazena inscrições
   e não usa a WhatsApp Business API — o mesmo princípio do Wizard de
   parceiros (`/seja-parceiro`).

Evento encerrado não exibe formulário. Se `participationUrl` estiver
preenchido no JSON, um botão "Acessar encontro" adicional é exibido.

## 7. Limitações sem backend

- Publicar conteúdo = commit + novo build/deploy.
- Sem confirmação automática de inscrição, lembretes, controle de
  vagas/lotação ou sincronização com calendário externo.
- Sem busca no servidor: filtros operam sobre os metadados já
  carregados (suficiente para o volume esperado de artigos/vagas).
- O painel administrativo existente (`/demo-admin`) **não foi alterado**
  por esta integração e continua funcionando como estava; ele não
  lê os arquivos de `src/content/` nem o `events.json`.
