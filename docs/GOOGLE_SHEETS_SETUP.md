# Google Sheets — configuração e operação da agenda

## 1. Objetivo

Permitir que Thaíssa gerencie os próximos encontros sem editar código ou fazer deploy. A planilha será a única interface de manutenção dos eventos no MVP.

## 2. Estrutura do arquivo

Nome sugerido: `Método Anywhere — Agenda de Eventos`.

Criar duas abas:

1. `Eventos`: tabela operacional.
2. `LEIA-ME`: instruções para a pessoa responsável pela agenda.

### Aba `Eventos`

A primeira linha deve conter estes cabeçalhos, exatamente nesta ordem:

| id | data | hora_inicio | hora_fim | titulo | tema | descricao | especialista | especialista_descricao | modalidade | link_participacao | link_inscricao | status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|

Cada linha representa uma ocorrência. Não cadastrar regras de recorrência no MVP. Para uma aula semanal, criar uma linha por data.

## 3. Regras de preenchimento

- `id`: identificador único, simples e estável; não reutilizar em outro evento.
- `data`: usar `YYYY-MM-DD`.
- `hora_inicio` e `hora_fim`: usar formato 24 horas `HH:mm`.
- `titulo`: nome curto e compreensível.
- `tema`: assunto ou categoria.
- `descricao`: resumo público; não inserir dados privados.
- `especialista`: nome que pode ser publicado.
- `especialista_descricao`: especialidade/cargo, se autorizado.
- `modalidade`: `online` ou `presencial`.
- `link_participacao`: URL HTTPS pública, quando já estiver definida.
- `link_inscricao`: URL HTTPS pública, quando houver inscrição.
- `status`: `rascunho`, `publicado` ou `cancelado`.

Um evento só entra na agenda se os campos obrigatórios estiverem válidos e `status` for `publicado`.

## 4. Validação e proteção

Configurar validação de dados para:

- `modalidade`: lista `online`, `presencial`.
- `status`: lista `rascunho`, `publicado`, `cancelado`.
- datas e horários com formato padronizado.

Recomendações:

- congelar a primeira linha;
- proteger cabeçalhos e fórmulas, se existirem;
- evitar células mescladas na tabela operacional;
- não compartilhar a planilha com permissão de edição pública;
- conceder edição apenas a responsáveis autorizados;
- manter dados pessoais e anotações internas fora dessa aba.

## 5. Como Thaíssa administra a agenda

### Publicar um novo evento

1. Abrir a planilha.
2. Ir à aba `Eventos`.
3. Adicionar uma nova linha no final.
4. Preencher ID, data, início, término, título, tema, especialista e modalidade.
5. Adicionar descrição e links, se disponíveis.
6. Definir status como `publicado` somente depois de revisar os dados.

### Alterar um evento

Editar a linha correspondente. A atualização será refletida após o período de cache definido para o site.

### Cancelar um evento

Alterar o status para `cancelado`. Não apagar a linha imediatamente; manter o registro ajuda a evitar confusão operacional. O evento deixa de aparecer na agenda pública após a atualização do cache.

### Manter um rascunho

Usar status `rascunho`. A linha permanece na planilha, mas não é publicada.

### Evento recorrente

Criar uma linha para cada ocorrência. Não há recorrência automática no MVP.

## 6. Fuso horário

Configurar a planilha e o projeto Apps Script com o fuso `America/Sao_Paulo`. Os campos `data`, `hora_inicio` e `hora_fim` devem ser tratados como horário local do evento.

Evitar que a planilha converta datas para formatos regionais ambíguos. O endpoint deve serializar datas como `YYYY-MM-DD` e horários como `HH:mm`.

## 7. Publicação via Google Apps Script

O Apps Script será responsável por:

1. Ler a aba `Eventos`.
2. Verificar cabeçalhos.
3. Validar campos obrigatórios.
4. Incluir apenas linhas publicadas.
5. Filtrar pelo intervalo solicitado (`from` e `to`).
6. Validar links públicos.
7. Converter nomes de colunas para o contrato camelCase da API.
8. Ordenar por data e horário.
9. Retornar JSON com eventos, intervalo, fuso e horário de atualização.

O script deve ser somente leitura. Não implementar rotas para criar, atualizar ou excluir linhas.

A forma de publicação do Apps Script e as permissões devem ser testadas em uma planilha de homologação antes de conectar a planilha real.

## 8. Teste técnico obrigatório

Antes da implementação final, executar um pequeno proof of concept:

- [ ] Criar planilha de teste com poucos eventos fictícios.
- [ ] Publicar Apps Script como Web App de leitura.
- [ ] Confirmar resposta JSON válida.
- [ ] Confirmar filtragem por intervalo.
- [ ] Confirmar exclusão de rascunhos e cancelados.
- [ ] Confirmar serialização de datas e horários.
- [ ] Testar chamada server-side a partir da função do provedor escolhido.
- [ ] Verificar redirecionamentos e cache.
- [ ] Alterar um evento e medir quando a atualização aparece.
- [ ] Confirmar que nenhuma informação privada é retornada.

Não presumir que CORS está resolvido. A opção preferida é a aplicação consultar `/api/events` e a função server-side consultar o Apps Script. Uma chamada direta do browser somente deve ser adotada se for testada nos navegadores alvo e se a exposição da URL for aceitável.

## 9. Aba `LEIA-ME`

Incluir instruções curtas e visíveis:

- Uma linha = um evento.
- Preencher data como `AAAA-MM-DD`.
- Preencher horário como `HH:mm`.
- Usar `rascunho` enquanto estiver preparando.
- Usar `publicado` para exibir no site.
- Usar `cancelado` para retirar da agenda.
- Não colocar telefone, e-mail privado, dados de participantes ou observações internas.
- Atualizações podem levar alguns minutos devido ao cache.
- Em caso de dúvida técnica, não alterar o Apps Script nem cabeçalhos.

## 10. Operação e contingência

- Manter um responsável alternativo com permissão de edição.
- Não apagar o Apps Script depois da publicação.
- Registrar a URL de implantação em local seguro de administração, não em conteúdo público.
- Se a agenda falhar, o restante do site continua disponível.
- A equipe deve poder corrigir um evento na planilha sem solicitar deploy.

## 11. Implementação (Fase 3) — Apps Script, proxy e homologação

A implementação de referência está em `scripts/google-apps-script/Code.gs`
(leitura somente da aba `Eventos`, validação estrita, cache de ~5 min via
`CacheService`, segredo compartilhado validado antes de qualquer leitura).

### 11.1. Configurar o Apps Script

1. Criar a planilha com as abas `Eventos` e `LEIA-ME` (seções 2–4 acima).
2. Extensões → Apps Script; colar o conteúdo de `Code.gs`.
3. Definições do projeto → Fuso horário: `(GMT-03:00) America/Sao_Paulo`.
4. Definições do projeto → Propriedades do script: criar `SHARED_SECRET`
   com um valor aleatório longo (nunca versionar, nunca imprimir em logs).
5. Implantar como Web App: "Executar como: eu", "Quem pode acessar:
   Qualquer pessoa". O acesso público do Web App é aceitável **somente**
   porque o script valida o segredo antes de ler células; sem segredo
   válido, nenhuma linha é lida ou devolvida.

> O segredo trafega como parâmetro `key` porque Web Apps do Apps Script não
> suportam headers customizados de forma confiável. Risco residual: logs de
> execução podem registrar parâmetros. Trate o segredo como rotacionável:
> se houver suspeita de vazamento, gere um novo nas Script Properties e na
> variável do proxy.

### 11.2. Variáveis do proxy (somente servidor)

| Variável | Onde | Valor |
|---|---|---|
| `GOOGLE_APPS_SCRIPT_URL` | Vercel (Settings → Environment Variables) | URL `/exec` do Web App |
| `GOOGLE_APPS_SCRIPT_SECRET` | Vercel | Mesmo valor de `SHARED_SECRET` |

Nunca usar prefixo `VITE_` para o segredo: ele jamais entra no bundle React.

#### Risco operacional do segredo na query string (M5)

O segredo trafega como parâmetro `key` da URL **entre o servidor (proxy) e
o Apps Script** — ele nunca é enviado ao navegador nem incluído no bundle
React, e o código da aplicação não o imprime em logs. Ainda assim, o Google
pode registrar a URL completa (incluindo o segredo) nos registros de
execução do Apps Script. Consequências práticas:

- O acesso de **edição ao projeto Apps Script deve ser restrito** às pessoas
  de confiança (quem vê os logs de execução vê o segredo).
- O segredo deve ser tratado como **rotacionável**: em suspeita de exposição,
  gere um novo valor nas Script Properties e atualize a variável do proxy.
- A rotação invalida a autenticação antiga, mas **não limpa caches**
  (ver §11.4) — após rotacionar, dados já cacheados continuam servíveis até
  seus TTLs expirarem.
- POST com corpo não é alternativa viável para este endpoint: Web Apps do
  Apps Script respondem a POSTs server-to-server com redirect que descarta
  método/corpo, e headers customizados não são acessíveis em `doGet`.

### 11.3. Homologação local

- A lógica é testada sem rede real: `pnpm test` cobre serviço, handler,
  validação de contrato e calendário com fixtures fictícias.
- Para exercitar o endpoint HTTP real em desenvolvimento: `vercel dev`
  (requer conta Vercel e as variáveis acima em `.env.local` — nunca
  commitar). O `vite dev`/`preview` NÃO serve `/api/*` (só a SPA).
- Verificar a resposta: `GET /api/events?from=AAAA-MM-DD&to=AAAA-MM-DD`
  deve devolver `{events, updatedAt, timeZone, range}`; parâmetros
  inválidos devolvem `400 INVALID_RANGE`; fonte fora do ar, `502`.

### 11.4. Cache e invalidação

- Apps Script: `CacheService` por intervalo (`v1_<from>_<to>`), TTL 300 s.
  A chave **não** inclui o segredo.
- Proxy: cache em memória por intervalo (TTL 300 s) + `s-maxage=300` na
  resposta; após expirar, `stale-while-revalidate=60` pode servir a cópia
  por até ~60 s adicionais enquanto revalida. Alterar a planilha reflete no
  site em até ~5 minutos (mais a janela SWR, no máximo).
- **Rotacionar o segredo NÃO invalida caches existentes.** A rotação apenas
  passa a rejeitar o segredo antigo (a autenticação é verificada antes da
  leitura do cache no Apps Script, portanto o segredo antigo não lê nem o
  cache); com o segredo novo, os caches atuais continuam sendo servidos até
  seus TTLs expirarem. Uma nova instância do serviço também não compartilha
  o cache em memória de instâncias anteriores (vida curta em serverless),
  mas isso não limpa o `CacheService` nem o cache HTTP de borda.
- Não há endpoint público de invalidação (por segurança). Para "forçar" uma
  atualização imediata só via operação manual no código do script (trocar o
  prefixo da chave, ex.: `v1_` → `v2_`) — reservado a incidentes.

### 11.5. Migração futura para o VPS (produção da cliente)

A lógica de negócio vive em `server/events/` (sem dependências de Vercel):
busca ao Apps Script, validação Zod, cache em memória e a função pura
`handleEventsRequest(query, service)`. No VPS, basta um servidor Node
convencional (ex.: `http.createServer` + `listen`) traduzir
requisição→`handleEventsRequest`→resposta, expondo `/api/events` atrás do
proxy reverso/HTTPS escolhido, com as mesmas variáveis de ambiente.
Nada no frontend muda. Único ponto a reavaliar no VPS: o cache em memória
passa a valer enquanto o processo viver — manter TTL de 5 minutos.
