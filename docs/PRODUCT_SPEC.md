# Product Specification — Método Anywhere

## 1. Resumo

O Método Anywhere é uma iniciativa de orientação para pessoas interessadas em trabalhar remotamente. A proposta central é mostrar caminhos, ferramentas e preparação para que participantes desenvolvam autonomia na busca por oportunidades. O projeto não promete emprego nem entrega uma vaga garantida.

A aplicação será uma React SPA com três funções públicas principais:

1. Apresentar o Método Anywhere e conduzir visitantes à comunidade gratuita.
2. Exibir a programação dos próximos 30 dias em um calendário interativo.
3. Captar propostas de especialistas interessados em atuar como parceiros.

## 2. Objetivos e conversões

### Objetivo primário

Converter visitantes interessados em trabalho remoto em participantes da comunidade gratuita, por meio do link oficial de convite do WhatsApp.

### Objetivos secundários

- Ajudar participantes e visitantes a encontrar os próximos encontros.
- Atrair profissionais que possam compartilhar conhecimento com a comunidade.
- Explicar com transparência os formatos de parceria e as regras de proteção da comunidade.

### Ações de conversão

| Público | Ação principal | Destino |
|---|---|---|
| Pessoa buscando trabalho remoto | Entrar na comunidade | Convite oficial do WhatsApp |
| Pessoa interessada em aula/evento | Consultar o evento e acessar o link disponível | Link do evento ou inscrição |
| Especialista | Apresentar proposta de parceria | Wizard e WhatsApp da Thaíssa |

## 3. Públicos

### 3.1. Pessoas interessadas em trabalho remoto

Precisam entender o que é o projeto, como a comunidade funciona, quais orientações oferece e como participar. A comunicação deve ser acessível e realista, sem sugerir que trabalho remoto é simples, garantido ou exclusivo de tecnologia.

### 3.2. Participantes da comunidade

Precisam consultar datas, horários, temas e especialistas dos próximos encontros. A agenda deve ser legível e funcional em telas pequenas.

### 3.3. Especialistas e potenciais parceiros

São profissionais interessados em compartilhar conhecimentos e experiências. Precisam entender os modelos de parceria, apresentar sua proposta e receber retorno da Thaíssa. O envio do formulário não representa aprovação ou contratação.

## 4. Mensagem e posicionamento

Frases documentadas nos materiais:

- “O caminho até o seu home office, um passo de cada vez.”
- “Eu não entrego a vaga. Eu te mostro o caminho.”
- “Você não precisa descobrir tudo sozinho.”
- “Home office não é bicho de sete cabeças.”

A redação final da landing page deverá ser validada pela Thaíssa. Não transformar frases de posicionamento em promessa de emprego, renda ou contratação.

## 5. Arquitetura de informação

Ordem sugerida da landing page:

1. **Hero:** proposta principal, apresentação breve e CTA para a comunidade.
2. **Sobre Thaíssa:** trajetória e experiência documentadas.
3. **Possibilidades do trabalho remoto:** áreas, dúvidas comuns e quebra de objeções.
4. **Comunidade:** vagas, contatos, encontros e conteúdo/conexões.
5. **Método:** cinco passos para preparar a busca por uma oportunidade.
6. **Agenda:** calendário interativo dos próximos 30 dias.
7. **Parceiros:** convite a especialistas e explicação dos modelos.
8. **Segurança:** sinais de golpes e regras de proteção à comunidade.
9. **Transparência:** participação gratuita e distinção entre comunidade gratuita e serviços opcionais.
10. **CTA final:** convite para entrar na comunidade.

O Wizard será acessado pelo CTA da seção de parceiros e deverá ter uma rota própria (`/seja-parceiro`) para oferecer espaço adequado em desktop e mobile.

## 6. Agenda — comportamento de produto

A agenda é um calendário de grade, não uma lista cronológica como apresentação principal.

- Janela móvel de 30 dias, incluindo a data atual.
- Sete colunas alinhadas aos dias da semana.
- Indicador nos dias com eventos; nenhum título dentro da célula.
- Clique/toque seleciona o dia e atualiza os detalhes.
- Hover no desktop pode pré-visualizar os detalhes.
- Desktop: calendário à esquerda, painel de detalhes à direita.
- Mobile: calendário acima, painel de detalhes abaixo.
- Todos os eventos do dia selecionado aparecem em ordem de horário.
- Dias sem eventos mostram estado vazio explícito.
- Sem eventos publicados, mostrar mensagem informativa.
- Falha da API não pode derrubar ou bloquear a landing page.

Os detalhes completos e critérios de aceite estão em `CALENDAR_UX_SPEC.md`.

## 7. Programa de parceiros — conteúdo documentado

O documento “Método Anywhere - Parceiros.pdf” descreve dois modelos:

### Modelo 1 — Parceria gratuita / Apoiador

- Encontro fixo semanal de uma hora ao vivo com a comunidade.
- Permissão para divulgar redes e contatos na última aula do mês.
- Autorização para usar o selo oficial de Apoiador do Método Anywhere nas redes sociais.

### Modelo 2 — Parceria paga / Parceiro oficial

- Horário fixo semanal na grade de encontros.
- Pitch de vendas e divulgação de mentorias ao final das chamadas.
- Destaque e co-marketing no Instagram oficial `@thaissa.rd`.
- Autorização para utilizar o selo oficial de Parceiro do Método Anywhere.
- O documento declara que 100% das vendas fechadas no privado ficam com o parceiro, sem comissão para o Método Anywhere.

### Valores apresentados no PDF

| Frequência | Total mensal documentado | Valor por aula documentado |
|---|---:|---:|
| 1 aula/mês | R$ 79,99 | R$ 79,99 |
| 2 aulas/mês | R$ 139,98 | R$ 69,99 |
| 3 aulas/mês | R$ 179,97 | R$ 59,99 |
| 4 aulas/mês | R$ 199,96 | R$ 49,99 |

O PDF informa ainda que, em mês com cinco semanas, a quinta aula é gratuita.

**Regra de publicação:** esses valores e condições são informações documentadas, mas precisam ser reconfirmados pela Thaíssa antes de serem publicados ou apresentados como oferta vigente. Não incluir preços no MVP por padrão.

### Regras de proteção da comunidade descritas no PDF

1. Zero abordagem privada sem solicitação prévia do próprio aluno.
2. Proibição de extrair contatos para listas externas, grupos próprios ou disparos.
3. Uso do nome Thaíssa Ribeiro e da marca Método Anywhere depende de aprovação prévia.

Essas regras devem ser apresentadas com clareza na área de parceiros. A forma de aceite no Wizard precisa ser validada como confirmação de ciência, não como substituto de contrato.

## 8. Wizard de parceiros

Fluxo aprovado em cinco etapas:

1. Sobre você.
2. Contato e presença profissional.
3. Conhecimento e proposta de aula.
4. Modelo de parceria e disponibilidade.
5. Revisão e encaminhamento.

A aplicação não armazena o formulário no servidor no MVP. No fim, apresenta uma mensagem estruturada e abre o Click to Chat oficial. A pessoa revisa e envia manualmente.

Detalhes de campos, validações e estados estão em `PARTNER_WIZARD.md`.

## 9. Princípios de UX

- Mobile-first real: desenhar e testar a menor viewport suportada antes de expandir para desktop.
- Não reduzir excessivamente os alvos de toque para acomodar elementos decorativos.
- Não inserir texto de evento nas células do calendário.
- Não depender de hover.
- Manter uma hierarquia visual clara entre CTA da comunidade e CTA de parceiros.
- Não colocar formulário longo em uma tela única.
- Preservar respostas ao voltar no Wizard.
- Exibir estados de carregamento, erro e vazio.
- Evitar modais essenciais em telas pequenas.
- Não esconder informação crítica em animações ou efeitos.

## 10. Métricas possíveis

Somente implementar analytics após escolha e aprovação do responsável. Métricas agregadas possíveis:

- Cliques no CTA de entrada da comunidade.
- Aberturas da rota do Wizard.
- Conclusões do fluxo até o botão de WhatsApp.
- Seleções de dias/eventos no calendário.

Não registrar respostas do Wizard, telefone, e-mail, links privados ou texto da mensagem em analytics. Nenhum evento analítico deve ser tratado como prova de que uma mensagem foi enviada ou de que alguém entrou no grupo.

## 11. Fora de escopo

Não construir sem nova aprovação: login, área de membros, banco de dados, CRM, pagamentos, reserva de vagas, gestão de capacidade, integração WhatsApp Business, disparos automáticos, chat, notificações, CMS próprio ou administração de parceiros.

> **Nota histórica (pós-MVP):** esta lista descreve o escopo do MVP original das Fases 1–4. Após a apresentação à cliente, a evolução para uma plataforma (blog, portal de vagas, inscrições em eventos, gestão de parceiros e dashboard administrativo) foi aprovada como **visão futura** e está documentada separadamente como proposta — não implementada. Nada desta seção foi silenciosamente revogado: cada item novo exige decisão arquitetural própria (persistência, autenticação, e-mail, LGPD) antes da implementação.
