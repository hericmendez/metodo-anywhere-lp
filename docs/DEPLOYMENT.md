# Deployment — Método Anywhere

## 1. Objetivo

Documentar requisitos de publicação da React SPA e da rota de leitura da agenda. O provedor ainda não foi escolhido; este documento evita acoplamento prematuro a uma plataforma.

## 2. Requisitos do provedor

O provedor escolhido deve suportar:

- hospedagem de SPA Vite;
- fallback de rotas para `index.html`, para que `/seja-parceiro` funcione ao recarregar;
- HTTPS;
- funções serverless ou mecanismo equivalente, caso seja adotado o proxy `/api/events`;
- variáveis de ambiente server-side;
- cache/revalidação, se disponíveis;
- logs operacionais sem registrar dados pessoais.

A escolha deve considerar custo, simplicidade, limites gratuitos, facilidade de manutenção e compatibilidade com o ambiente do projeto.

## 3. Ambientes

Manter, quando viável:

- desenvolvimento local;
- preview/homologação;
- produção.

A planilha de teste e o endpoint de homologação devem ser separados da planilha real até a validação.

## 4. Configuração

Exemplos de configurações públicas:

- nome do projeto;
- link oficial da comunidade;
- telefone público do WhatsApp;
- links sociais aprovados.

Exemplo de configuração server-side, se proxy existir:

- `GOOGLE_APPS_SCRIPT_URL` — URL de implantação do Web App.

Não publicar o valor de `GOOGLE_APPS_SCRIPT_URL` no bundle se a arquitetura exigir que permaneça server-side. Não colocar tokens/credenciais em variáveis `VITE_*`.

Os valores reais só devem ser configurados depois de confirmação e sem inseri-los neste documento versionado.

## 5. Roteamento SPA

Configurar fallback para `index.html` em rotas da aplicação. Testar acesso direto e refresh em `/` e `/seja-parceiro`.

Se a rota do Wizard for implementada por React Router, garantir que a plataforma sirva o shell da SPA nessa rota. Não presumir que o comportamento padrão do provedor resolve isso.

## 6. API `/api/events`

Se houver função serverless:

1. Validar `from` e `to`.
2. Fazer chamada server-side ao Apps Script.
3. Tratar respostas não-2xx, timeout e JSON inválido.
4. Validar e normalizar os eventos.
5. Aplicar cache limitado (alvo inicial: até cinco minutos).
6. Retornar apenas os campos públicos do contrato.
7. Não registrar dados sensíveis.

Se o provedor escolhido não oferecer função adequada, reavaliar a integração antes de substituir o requisito por chamada direta do browser. A prova técnica deve demonstrar CORS, redirects, cache e privacidade.

## 7. Checklist pré-publicação

- [ ] Build de produção executado com sucesso.
- [ ] Typecheck e lint executados.
- [ ] Testes executados.
- [ ] Fallback SPA validado.
- [ ] Rota `/seja-parceiro` abre diretamente e sobrevive a refresh.
- [ ] `/api/events` responde corretamente em produção, se existir.
- [ ] Variáveis de ambiente configuradas no ambiente correto.
- [ ] Nenhum segredo presente no bundle.
- [ ] Planilha de produção e permissões conferidas.
- [ ] Telefone e links oficiais confirmados.
- [ ] Eventos reais revisados pela Thaíssa.
- [ ] Links de participação/inscrição testados.
- [ ] Agenda funciona com lista vazia e com erro.
- [ ] Wizard gera mensagem correta.
- [ ] WhatsApp abre com mensagem codificada e envio manual.
- [ ] Política/aviso de privacidade revisado.
- [ ] Metadados, favicon e Open Graph revisados.
- [ ] Testes em mobile e desktop concluídos.
- [ ] Autorização expressa para publicar recebida.

## 8. Procedimento de publicação

1. Confirmar branch e estado do repositório.
2. Revisar o diff e arquivos não rastreados.
3. Executar verificações locais.
4. Criar/validar preview.
5. Testar o preview em mobile e desktop.
6. Conferir agenda e Wizard no ambiente de preview.
7. Obter aprovação explícita.
8. Publicar em produção.
9. Fazer smoke test de rotas, agenda, links e WhatsApp.
10. Registrar URL, data, commit/release e eventuais limitações.

Não realizar deploy, promoção, rollback, alteração remota ou configuração de domínio sem autorização explícita.

## 9. Pós-publicação

- Conferir se a planilha continua publicando os dados.
- Conferir se o cache expira conforme esperado.
- Conferir se o caminho `/seja-parceiro` funciona por acesso direto.
- Não enviar mensagens reais de teste à Thaíssa sem combinar previamente.
- Documentar qualquer incidente e evitar expor dados pessoais em logs ou relatórios.
