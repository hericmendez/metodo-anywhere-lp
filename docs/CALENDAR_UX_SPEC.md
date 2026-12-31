# Calendar UX Specification — próximos 30 dias

## 1. Objetivo

Criar uma visualização de calendário interativa, inspirada em padrões familiares de agenda digital, para que visitantes identifiquem rapidamente os dias com aulas e palestras e consultem os detalhes sem dificuldade.

O calendário é mobile-first. A usabilidade em telas pequenas é requisito central, não uma adaptação posterior.

## 2. Decisões aprovadas

- Exibir os próximos 30 dias, incluindo hoje.
- Grade de sete colunas.
- Dias com eventos recebem indicador visual.
- Os nomes dos eventos não aparecem dentro das células.
- Selecionar um dia mostra os detalhes dos eventos daquele dia.
- Desktop: painel de detalhes à direita da grade.
- Mobile: painel de detalhes abaixo da grade.
- Hover pode pré-visualizar detalhes no desktop.
- Toque/clique/teclado são meios completos e suficientes de interação.
- Não usar um popover como única superfície de detalhes.
- Não permitir rolagem horizontal no calendário mobile.

## 3. Estrutura da seção

1. Eyebrow/identificação da agenda.
2. Título e breve explicação.
3. Cabeçalho do calendário com intervalo visível.
4. Grade de dias.
5. Legenda dos indicadores.
6. Painel de detalhes do dia ativo.
7. Informação de atualização, se disponível.

O calendário e o painel de detalhes devem parecer uma única unidade funcional, não duas seções independentes.

## 4. Modelo visual

### 4.1. Desktop

Composição em duas colunas:

- Calendário à esquerda, com largura dominante.
- Painel de detalhes à direita, com largura suficiente para títulos, horários e descrições.
- O painel pode manter altura estável para evitar saltos excessivos quando se troca a data.
- O calendário não deve ficar tão comprimido que prejudique os alvos de seleção.

Proporção inicial a testar: aproximadamente 60–65% para a grade e 35–40% para detalhes. A proporção final depende da largura do container e dos textos reais.

### 4.2. Mobile

Ordem vertical:

1. Cabeçalho/intervalo.
2. Grade de sete colunas.
3. Legenda compacta.
4. Painel do dia selecionado.

A grade deve ocupar praticamente toda a largura interna disponível. Reduzir margens decorativas antes de reduzir a área clicável. Não introduzir rolagem horizontal.

## 5. Grade de calendário

### 5.1. Janela

- `startDate`: data de hoje no fuso `America/Sao_Paulo`.
- `endDate`: `startDate + 29 dias`.
- Ambas as extremidades são inclusivas.
- A janela é recalculada quando a página é aberta e ao detectar retorno à página depois de mudança de data civil.
- Não há navegação ilimitada para meses anteriores ou distantes no MVP.

### 5.2. Alinhamento

- Sete colunas fixas.
- Semana iniciada na segunda-feira como padrão brasileiro.
- Cabeçalhos: Seg, Ter, Qua, Qui, Sex, Sáb, Dom; utilizar nomes completos ou abreviações acessíveis.
- Gerar células de preenchimento antes do primeiro dia da janela para alinhar a semana.
- Gerar células vazias ao final até completar a última linha, se necessário.
- Datas fora da janela não são selecionáveis nem podem parecer dias válidos do período.
- A grade pode ter até seis linhas.

O algoritmo deve produzir exatamente os 30 dias ativos, além das células de preenchimento necessárias. Não gerar um mês inteiro como substituto da janela de 30 dias.

### 5.3. Células

Cada dia ativo é um botão com:

- número do dia;
- indicador de evento, quando aplicável;
- estado visual para hoje;
- estado visual para selecionado;
- estado de foco;
- estado de pré-visualização por hover, quando suportado.

Não incluir título, avatar ou texto longo de evento dentro da célula.

### 5.4. Área de toque

Alvo recomendado: pelo menos 44 × 44 CSS px por dia.

A grade deve priorizar largura útil:

- ocupar praticamente toda a largura do container mobile;
- utilizar espaçamento horizontal muito pequeno;
- reduzir padding lateral externo antes de reduzir a célula;
- testar viewport de 320 CSS px;
- manter altura confortável, preferencialmente perto de 48 px ou maior.

Se um layout não conseguir manter a largura útil e a legibilidade, simplificar decoração e espaçamentos. Não resolver o problema com rolagem horizontal.

## 6. Indicadores de eventos

- Dia sem evento: número sem marcador.
- Dia com um evento: marcador discreto.
- Dia com vários eventos: marcador e quantidade, desde que caibam sem comprometer o toque; alternativamente, usar um indicador com contador acessível.
- Nunca depender somente da cor.
- A legenda deve explicar o significado do marcador.
- O nome acessível do botão deve informar a data e a quantidade de eventos, por exemplo: “15 de janeiro, 2 eventos”.

A decisão visual entre ponto, pequeno traço ou contador deve respeitar o manual de marca e ser validada no protótipo mobile.

## 7. Seleção e pré-visualização

### 7.1. Seleção

- Clique ou toque fixa a data selecionada.
- Teclado pode focar e selecionar os dias.
- O dia selecionado recebe estado visual inequívoco.
- O painel exibe os eventos da data selecionada.
- Se não houver evento, exibe mensagem contextual, não uma área vazia.

### 7.2. Hover no desktop

Hover pode pré-visualizar detalhes sem substituir a seleção fixa:

1. O usuário passa o mouse por um dia.
2. O painel mostra temporariamente os eventos dessa data.
3. O dia selecionado continua marcado como selecionado.
4. Ao sair do dia, o painel retorna à data selecionada.
5. Clicar fixa a nova data.

Hover não pode ser a única forma de abrir detalhes. Em dispositivos touch, ele não é necessário.

### 7.3. Foco de teclado

O foco pode atualizar uma pré-visualização, mas deve permanecer visualmente distinto da seleção. O usuário deve conseguir percorrer os dias com teclado sem perder a referência de qual data está selecionada.

## 8. Painel de detalhes

O painel apresenta todos os eventos da data ativa, em ordem crescente de horário.

Cada evento deve mostrar, quando disponível:

- horário de início e fim;
- título;
- tema;
- especialista;
- breve descrição;
- modalidade;
- ação de participação ou inscrição.

A ação varia de acordo com os dados:

- `participationUrl` presente: “Acessar encontro” ou rótulo validado.
- inscrição: pelo formulário de interesse via WhatsApp (nome + e-mail), sem URL externa — o campo `registrationUrl` foi removido do contrato (correção B4/B-2).
- nenhum link de participação: não exibir botão inativo; mostrar informação adequada, como “As informações de acesso serão divulgadas pela organização”, somente se essa orientação for confirmada.

Não presumir que todos os eventos terão link aberto ou inscrição.

## 9. Estados

### Loading

- Skeleton ou estado de carregamento discreto.
- Manter a geometria do calendário estável para evitar layout shift.

### Success

- Calendário com os dias e indicadores.
- Painel do dia ativo.
- Opcionalmente mostrar horário da última atualização.

### Dia sem eventos

Mensagem sugerida: “Não há encontros programados para este dia.”

### Sem eventos na janela

Mensagem sugerida: “Ainda não há encontros publicados para os próximos 30 dias. Volte em breve para conferir a programação.”

### Error

Mensagem sugerida: “Não foi possível atualizar a agenda agora.”

Disponibilizar ação de tentar novamente. A falha da agenda não pode interromper o restante da landing page.

## 10. Atualização dos dados

- Consultar a API ao carregar a seção ou conforme estratégia de carregamento aprovada.
- Cache server-side sugerido de até cinco minutos.
- Revalidar ao retornar à aba se a última leitura estiver vencida.
- Evitar polling agressivo.
- Permitir tentativa manual de atualização quando o estado for de erro.
- Não prometer atualização em tempo real.

## 11. Datas e fuso

Fuso: `America/Sao_Paulo`.

Datas dos eventos são datas civis `YYYY-MM-DD`. Horários são strings `HH:mm`. Não converter a data civil para UTC e depois renderizar localmente sem controle.

Testar:

- virada de mês;
- virada de ano;
- janela que começa no fim de um mês;
- mês de fevereiro;
- anos bissextos;
- início da semana no domingo e na segunda em datas de teste;
- evento no primeiro e no último dia da janela.

## 12. Responsividade e breakpoints

Usar breakpoints definidos pelo layout real, não assumir tamanhos fixos sem testar.

Comportamento mínimo:

- Mobile estreito: sete colunas, sem overflow horizontal, painel abaixo.
- Tablet: escolher lado a lado somente se a grade e o painel preservarem legibilidade; caso contrário, manter pilha vertical.
- Desktop: grade à esquerda e painel à direita.

Não impor a composição desktop em larguras em que cada coluna fique pequena demais.

## 13. Acessibilidade

- Usar `<button>` para dias selecionáveis.
- Disponibilizar nome acessível completo para cada data.
- Comunicar seleção com semântica apropriada.
- Não usar somente cor para indicar eventos ou seleção.
- Foco sempre visível.
- Garantir contraste nos marcadores.
- O hover deve ter equivalente por foco/seleção.
- A lista de eventos deve ter headings/estrutura semântica.
- Não mover foco automaticamente ao selecionar uma data por mouse/touch.
- Anunciar atualizações relevantes do painel com região apropriada, sem gerar anúncios excessivos.

## 14. Critérios de aceite

- [ ] A janela contém exatamente hoje e os 29 dias seguintes.
- [ ] A grade possui sete colunas e até seis linhas.
- [ ] O começo da semana segue a configuração aprovada.
- [ ] Datas fora da janela não podem ser selecionadas.
- [ ] Dia com evento possui indicador visual e nome acessível.
- [ ] Selecionar um dia atualiza o painel.
- [ ] Hover no desktop pré-visualiza sem substituir a seleção fixa.
- [ ] Em touch, tocar no dia executa a seleção sem depender de hover.
- [ ] Desktop apresenta detalhes à direita.
- [ ] Mobile apresenta detalhes abaixo.
- [ ] A grade não apresenta rolagem horizontal em 320 CSS px.
- [ ] Os alvos de toque são confortáveis e buscam pelo menos 44 × 44 CSS px.
- [ ] Todos os eventos de uma data são exibidos em ordem de horário.
- [ ] Data sem evento possui mensagem explícita.
- [ ] Falha da API não afeta o restante da página.
- [ ] Datas e horários respeitam `America/Sao_Paulo`.
- [ ] Navegação por teclado e foco foram testados.
