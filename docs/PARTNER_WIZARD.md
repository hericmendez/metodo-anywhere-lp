# Partner Wizard — especificação funcional

## 1. Objetivo

Captar propostas de profissionais interessados em compartilhar conhecimento com a comunidade Método Anywhere. O fluxo deve parecer uma apresentação profissional, não um formulário burocrático.

O Wizard não aprova parceiros, não reserva horários, não fecha contrato e não realiza pagamento. Ele organiza as informações para que o visitante as envie à Thaíssa pelo WhatsApp.

## 2. Acesso e navegação

- CTA na landing page: “Quero ser parceiro” ou texto aprovado pela Thaíssa.
- Rota sugerida: `/seja-parceiro`.
- A tela deve oferecer retorno à landing page.
- O fluxo deve funcionar por teclado e touch.
- O estado do formulário permanece durante a navegação entre etapas.
- Não exigir login.

## 3. Etapas aprovadas

### Etapa 1 — Sobre você

Objetivo: identificar o profissional.

Campos:

| Campo | Obrigatório | Orientação |
|---|---|---|
| Nome completo | Sim | Nome pelo qual a pessoa se identifica profissionalmente |
| Profissão/área | Sim | Ex.: RH, vendas, design, idiomas |
| Especialidade | Sim | Principal área de domínio |

### Etapa 2 — Contato e presença profissional

| Campo | Obrigatório | Orientação |
|---|---|---|
| WhatsApp | Sim | DDD e número; normalizar para uso na mensagem |
| E-mail | Sim | Validar formato |
| LinkedIn | Não | URL profissional |
| Instagram | Não | URL ou identificador público |
| Site/portfólio/outro link | Não | Permitir mais de um link, com limite razoável |

A interface pode tratar os links como uma lista dinâmica simples. Não obrigar a pessoa a possuir redes profissionais.

### Etapa 3 — O que você gostaria de ensinar?

| Campo | Obrigatório | Orientação |
|---|---|---|
| Temas propostos | Sim | Um ou mais assuntos que gostaria de abordar |
| Apresentação profissional | Sim | Resumo de experiência, atuação e relação com os temas |
| Experiência relacionada | Não | Projetos, aulas, palestras ou atuação pertinente |

Usar limites de caracteres e contadores discretos. Não solicitar currículo em anexo no MVP.

### Etapa 4 — Modelo de parceria e disponibilidade

Opções:

1. **Apoiador — parceria gratuita.** O PDF descreve um encontro semanal fixo de uma hora, possibilidade de divulgar redes e contatos na última aula do mês e uso do selo de Apoiador, mediante autorização.
2. **Parceiro oficial — parceria paga.** O PDF descreve horário fixo semanal, possibilidade de pitch/divulgação de mentorias ao final das chamadas, destaque/co-marketing no Instagram e uso de selo oficial, mediante autorização.
3. **Quero conversar antes.** Para pessoas que precisam entender os formatos antes de demonstrar preferência.

Campos:

- Interesse: `free`, `paid` ou `undecided`.
- Frequência desejada: preferência declarada, sem representar compromisso.
- Dias disponíveis: múltipla seleção.
- Faixas de horário: múltipla seleção ou texto estruturado conforme decisão de UX.
- Formato: online, presencial ou ambos.

A seleção de parceria paga não deve exigir pagamento nem ser interpretada como aceite comercial.

**Preços:** o PDF apresenta valores progressivos para 1–4 aulas mensais e uma quinta aula gratuita em mês com cinco semanas. Não exibir esses valores no Wizard até a Thaíssa confirmar que continuam vigentes e deseja publicá-los. Os valores documentados estão registrados em `PRODUCT_SPEC.md`.

### Etapa 5 — Revisão e encaminhamento

Exibir resumo de todos os dados, organizados por seção. Cada seção deve ter ação “Editar” que retorna à etapa correspondente sem apagar respostas.

Antes de continuar:

- Exibir uma nota clara de que a proposta será encaminhada à Thaíssa para avaliação.
- Obter confirmação para compartilhar os dados preenchidos com a Thaíssa pelo WhatsApp.
- Considerar um checkbox separado de ciência das regras de proteção da comunidade, após validação do texto pela Thaíssa.

O aceite não deve ser descrito como contrato ou aprovação automática.

## 4. Regras do programa a apresentar

O documento oficial de parceiros estabelece:

- Não abordar membros no privado sem solicitação prévia do próprio aluno.
- Não extrair contatos para listas externas, grupos próprios ou disparos.
- O uso do nome Thaíssa Ribeiro e da marca Método Anywhere depende de aprovação prévia.

Essas regras devem ficar acessíveis na seção de parceiros e/ou no Wizard. A confirmação de leitura é recomendada, mas a redação final e sua natureza devem ser aprovadas pela Thaíssa.

## 5. Estado e navegação

Estados mínimos:

- etapa atual;
- dados preenchidos;
- erros por campo;
- estado de validação;
- estado de revisão;
- mensagem final gerada.

Comportamento:

- Continuar valida a etapa atual.
- Voltar preserva todos os dados.
- Editar no resumo retorna à etapa certa.
- Campos opcionais podem permanecer vazios.
- A conclusão não pode ser acionada se os campos obrigatórios/consentimentos necessários estiverem inválidos.
- Não limpar respostas antes de abrir o WhatsApp.

Não persistir os dados no servidor. Não registrar respostas em analytics. Evitar localStorage no MVP; se houver necessidade futura de persistência temporária, informar o usuário e rever o tratamento de dados.

## 6. Validação

### Regras gerais

- Validar cada etapa antes de avançar.
- Mensagens de erro específicas, em português claro.
- Associar erros aos campos e anunciar quando necessário.
- Não validar somente no submit final.
- Normalizar espaços em branco.
- Limitar tamanhos de campos longos.
- Validar links como URLs HTTPS quando inseridos como URL.
- Validar e-mail sem regras excessivamente restritivas.
- Validar WhatsApp e solicitar confirmação do número com DDD.

### Limites iniciais sugeridos

Os limites devem ser ajustáveis e não são conteúdo comercial:

- Nome: 2–100 caracteres.
- Profissão: 2–100 caracteres.
- Especialidade: 2–120 caracteres.
- Apresentação: 50–1.000 caracteres.
- Tema: até 160 caracteres por item.
- Links: até 5 URLs.

Se os limites forem alterados, atualizar os testes e este documento.

## 7. Mensagem para WhatsApp

### Destino

Usar `https://wa.me/{phoneDigits}?text={encodedMessage}`.

O número deve ser configurado uma única vez. O telefone histórico presente nos materiais deve ser reconfirmado antes de publicação; não assumir que permanece atual.

### Modelo de mensagem

```text
Olá, Thaíssa! Tenho interesse em apresentar uma proposta de parceria com o Método Anywhere.

SOBRE MIM
Nome:
Profissão/área:
Especialidade:

CONTATO
WhatsApp:
E-mail:

PRESENÇA PROFISSIONAL
Links:

PROPOSTA DE CONTEÚDO
Temas:
Apresentação:
Experiência relacionada:

MODELO DE PARCERIA
Interesse:
Frequência desejada:

DISPONIBILIDADE
Dias:
Horários:
Formato:

Enviei essas informações pelo formulário da landing page.
```

A implementação deve omitir linhas vazias e formatar listas de forma legível. Não adicionar textos que pareçam aprovação, cobrança ou compromisso.

### Ação final

- Gerar a mensagem localmente.
- Construir a URL com `URL` e `URLSearchParams`.
- Abrir o Click to Chat somente após ação explícita do usuário.
- Preferir um link/botão que o navegador reconheça como navegação iniciada pelo usuário, para reduzir bloqueio de popup.
- Oferecer “Copiar mensagem” como alternativa.
- Informar que a pessoa precisa enviar manualmente pelo WhatsApp.

Nunca utilizar endpoints internos do WhatsApp Web, automação de sessão, scripts de clique ou mecanismos não oficiais de envio.

## 8. Privacidade

O formulário coleta dados pessoais e profissionais. A interface deve explicar:

- quais dados são solicitados;
- por que são solicitados;
- que serão incluídos na mensagem destinada à Thaíssa;
- que o visitante inicia o encaminhamento ao clicar no botão;
- que o envio só ocorre quando a pessoa confirma no WhatsApp.

Não declarar conformidade jurídica garantida. A nota de privacidade deve ser revisada pela responsável pelo projeto e, se necessário, por profissional qualificado. Não incluir dados em ferramentas de analytics ou logs.

## 9. Responsividade e acessibilidade

- Mobile-first.
- Uma etapa por vez.
- Campos em coluna única no mobile.
- Botões de voltar/continuar visíveis e com alvos de toque confortáveis.
- Indicador de progresso com texto (“Etapa 2 de 5”), não apenas barra.
- Foco previsível ao trocar de etapa.
- Erros próximos aos campos.
- Navegação integral por teclado.
- Não usar cor como único indicador de erro/seleção.
- Resumo organizado e editável em tela pequena.

## 10. Estados

- Inicial/apresentação.
- Preenchimento de cada etapa.
- Erros de validação.
- Revisão.
- Pronto para WhatsApp.
- WhatsApp aberto ou ação de copiar disponível.

Não afirmar que a mensagem foi entregue ou recebida.

## 11. Critérios de aceite

- [ ] Wizard possui cinco etapas conforme aprovado.
- [ ] Todos os campos e textos estão em português claro.
- [ ] Validação ocorre por etapa.
- [ ] Voltar não apaga as respostas.
- [ ] Resumo permite editar cada etapa.
- [ ] Opções de parceria não sugerem aprovação ou contratação automática.
- [ ] Nenhum preço não confirmado é publicado.
- [ ] Regras de proteção da comunidade são apresentadas após validação do conteúdo.
- [ ] Consentimento/aviso de privacidade foi revisado.
- [ ] Mensagem é legível e omite campos vazios.
- [ ] URL do WhatsApp é codificada corretamente.
- [ ] Telefone oficial foi confirmado.
- [ ] A pessoa precisa confirmar o envio no WhatsApp.
- [ ] Existe alternativa para copiar a mensagem.
- [ ] Dados não são enviados antes da ação explícita.
- [ ] Respostas não são registradas em analytics/logs.
- [ ] Fluxo testado em mobile e desktop.
- [ ] Navegação por teclado e foco foram verificados.

## 12. Implementação (Fase 4)

Implementado em `src/features/partner-wizard/` (estado local, Zod por etapa +
schema completo na revisão, sem persistência/banco/analytics):

- Links profissionais e temas são coletados em textarea — **um item por
  linha** (links: até 5, HTTPS ou `@usuário`; temas: até 10 × 160 caracteres)
  — em vez de lista dinâmica de inputs, por simplicidade e acessibilidade.
- A etapa 4 usa cards de rádio para interesse/formato e chips de checkbox
  para dias/faixas. Nenhum preço é exibido ou coletado (D-006).
- Na revisão, **dois consentimentos explícitos e não pré-marcados** são
  exigidos antes de gerar a mensagem/link: (1) autorização de compartilhamento
  pelo WhatsApp; (2) ciência das regras de proteção. **Textos provisórios**,
  pendentes de redação final aprovada pela Thaíssa — esta implementação não
  os apresenta como política definitiva.
- A mensagem é montada somente após o schema completo validar **e** os dois
  consentimentos serem marcados; “Enviar pelo WhatsApp” vira link
  `wa.me` apenas nesse ponto. Sem `VITE_CLIENT_WHATSAPP` válido, nenhum link
  é gerado (nota de indisponibilidade na tela) e copiar continua disponível.
- “Copiar mensagem” usa a Clipboard API com feedback `aria-live` de sucesso
  ou falha honesta; copiar não limpa o formulário.
- `relatedExperience` (campo opcional da etapa 3) foi acrescentado ao
  contrato em `DATA_CONTRACTS.md`.
