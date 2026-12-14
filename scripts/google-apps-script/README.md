# Google Apps Script — agenda Método Anywhere

Implementação somente-leitura da API de eventos, consumida pelo proxy
server-side (`/api/events`). Arquitetura completa em
`docs/GOOGLE_SHEETS_SETUP.md` (§11) e contrato em `docs/DATA_CONTRACTS.md`.

## Arquivo

- `Code.gs` — única fonte do script. `doGet` valida o segredo compartilhado
  (`SHARED_SECRET` nas Script Properties) **antes** de ler a planilha, lê
  apenas a aba `Eventos`, publica somente linhas `status=publicado` válidas,
  normaliza datas (`AAAA-MM-DD`) e horários (`HH:mm`), ordena por data/hora,
  aplica cache de ~5 minutos (`CacheService`) e devolve somente os campos
  públicos do contrato.

## Configuração resumida

1. Planilha com abas `Eventos` (cabeçalhos exatos do contrato) e `LEIA-ME`.
2. Apps Script → Settings → Time zone: `America/Sao_Paulo` — e o fuso da
   **planilha** também em `America/Sao_Paulo` (Arquivo → Configurações →
   Fuso horário). Os dois precisam coincidir para datas/horas digitadas
   serem formatadas no fuso de negócio. A leitura usa `getValues()`
   (valores tipados), portanto Thaíssa digita datas/horas normalmente numa
   planilha pt-BR — não é preciso formatar células como texto puro.
3. Script Properties → `SHARED_SECRET` (valor aleatório; nunca versionar).
4. Deploy → Web App: "Execute as: Me", "Who has access: Anyone".
5. No proxy: `GOOGLE_APPS_SCRIPT_URL` (URL `/exec`) e
   `GOOGLE_APPS_SCRIPT_SECRET` (mesmo valor), somente no servidor.

## Restrições preservadas

- Somente leitura: nenhuma rota de escrita/criação/exclusão.
- Sem exposição de campos internos (status, notas, contatos, e-mails).
- Sem credenciais no código, no bundle React ou neste repositório.
- Homologar sempre em planilha de teste antes de ligar a planilha real.
