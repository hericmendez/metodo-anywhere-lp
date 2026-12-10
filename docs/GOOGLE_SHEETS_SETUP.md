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
