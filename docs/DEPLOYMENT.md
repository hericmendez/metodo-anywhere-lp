# Deployment — Método Anywhere

## 1. Objetivo

Documentar requisitos de publicação da React SPA 100% estática (sem backend nem API). O build acontece no provedor a partir do repositório; este documento evita acoplamento desnecessário a uma plataforma específica.

## 2. Requisitos do provedor

O provedor escolhido deve suportar:

- hospedagem de SPA Vite (build estático);
- fallback de rotas para `index.html`, para que `/seja-parceiro`, `/blog/:slug`, `/vagas/:slug` e `/eventos` funcionem ao recarregar;
- HTTPS;
- variáveis públicas de build `VITE_COMMUNITY_URL` e `VITE_CLIENT_WHATSAPP` (não há variáveis de servidor nesta implementação);
- logs operacionais sem registrar dados pessoais.

A escolha deve considerar custo, simplicidade, limites gratuitos, facilidade de manutenção e compatibilidade com o ambiente do projeto.

## 3. Ambientes

Manter, quando viável:

- desenvolvimento local;
- preview/homologação;
- produção.

Não há ambientes de dados distintos: o conteúdo (artigos, vagas e eventos) é o versionado no repositório, e mudanças só vão a produção com novo build.

## 4. Configuração

Exemplos de configurações públicas:

- nome do projeto;
- link oficial da comunidade;
- telefone público do WhatsApp;
- links sociais aprovados.

As únicas variáveis são as públicas `VITE_COMMUNITY_URL` e
`VITE_CLIENT_WHATSAPP` (ver `.env.example`), configuradas no provedor
como variáveis de **build**. Não colocar tokens/credenciais em
variáveis `VITE_*` — elas são embutidas no bundle e visíveis aos
visitantes.

Os valores reais só devem ser configurados depois de confirmação e sem inseri-los neste documento versionado.

## 5. Roteamento SPA

Configurar fallback para `index.html` em rotas da aplicação. Testar acesso direto e refresh em `/` e `/seja-parceiro`.

Se a rota do Wizard for implementada por React Router, garantir que a plataforma sirva o shell da SPA nessa rota. Não presumir que o comportamento padrão do provedor resolve isso.

## 6. Sem API: agenda e conteúdo estáticos

Não existe endpoint `/api/events` nem função serverless nesta
implementação:

1. Os eventos vêm de `src/data/events.json` (validado com Zod em
   build/teste; JSON inválido falha explicitamente).
2. Artigos e vagas são HTML versionado em `src/content/`; arquivo com
   metadados inválidos falha o build/testes em vez de desaparecer.
3. Inscrições e Wizard apenas montam mensagens e abrem o WhatsApp —
   nenhuma persistência no servidor.

> **Histórico (superseded):** este documento descreveu uma API
> `/api/events` sobre Google Apps Script/planilha com proxy server-side.
> Substituída pela decisão D-014; a integração foi removida.

## 7. Checklist pré-publicação

- [ ] Build de produção executado com sucesso.
- [ ] Typecheck e lint executados.
- [ ] Testes executados.
- [ ] Fallback SPA validado.
- [ ] Rota `/seja-parceiro` abre diretamente e sobrevive a refresh.
- [ ] Variáveis públicas de build (`VITE_COMMUNITY_URL`, `VITE_CLIENT_WHATSAPP`) configuradas no provedor.
- [ ] Nenhum segredo presente no bundle.
- [ ] Telefone e links oficiais confirmados.
- [ ] Eventos reais revisados pela Thaíssa (substituir placeholders de `src/data/events.json`).
- [ ] Links de participação testados; vaga-modelo substituída/removida.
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

- Conferir se o conteúdo publicado corresponde ao commit em produção.
- Conferir se `/seja-parceiro`, `/eventos`, `/blog/:slug` e `/vagas/:slug` funcionam por acesso direto.
- Não enviar mensagens reais de teste à Thaíssa sem combinar previamente.
- Documentar qualquer incidente e evitar expor dados pessoais em logs ou relatórios.

---

## Atualização — conteúdo estático (produção 01/01/2027)

Não há mais endpoint `/api/events`, funções server-side nem variáveis de
servidor: a aplicação é uma SPA 100% estática. No provedor, basta:

1. Build: `pnpm build` (ou comando equivalente do provedor).
2. Variáveis públicas de build: `VITE_COMMUNITY_URL` e
   `VITE_CLIENT_WHATSAPP` (ver `.env.example`). São embutidas no bundle —
   sem elas, CTAs/formulários de WhatsApp ficam indisponíveis na UI.
3. Fallback de SPA para `index.html` em todas as rotas (já em
   `vercel.json` quando o provedor é a Vercel).

Novas vagas/artigos/eventos exigem novo deploy. Ver `docs/CONTENT_GUIDE.md`.
