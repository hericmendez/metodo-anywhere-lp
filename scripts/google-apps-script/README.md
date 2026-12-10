# Google Apps Script — agenda Método Anywhere

Este diretório é reservado ao código de publicação da agenda. O script ainda não está implementado: primeiro deve ser feita a prova técnica documentada em `docs/GOOGLE_SHEETS_SETUP.md`.

## Responsabilidade

Publicar uma API JSON somente leitura a partir da aba `Eventos` da planilha. O endpoint deve:

- validar parâmetros `from` e `to`;
- ler e verificar os cabeçalhos;
- filtrar `status=publicado`;
- validar os campos públicos;
- filtrar o intervalo solicitado;
- ordenar por data e horário;
- converter para o contrato de `docs/DATA_CONTRACTS.md`;
- retornar somente dados aprovados para publicação.

## Restrições

- Não implementar operações de escrita.
- Não expor campos privados.
- Não aceitar HTML executável.
- Não assumir que a planilha está publicamente editável.
- Não armazenar credenciais no código cliente.
- Não implantar sobre a planilha real sem autorização.

## Configuração futura

A implantação deverá usar o identificador da planilha de teste durante desenvolvimento. A URL do Web App e demais detalhes operacionais devem ser guardados em local de configuração apropriado. A publicação em produção exige validação das permissões e autorização da responsável pelo projeto.
