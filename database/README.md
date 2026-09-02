# Database

Camada de persistência do projeto.

- `bootstrap/`: scripts executados somente na criação de um volume PostgreSQL. O bootstrap cria os usuários da aplicação, o banco dedicado do n8n usando `TEMPLATE template0` e os grants necessários.
- `migrations/`: alterações versionadas aplicadas pelo serviço `db-migrate`.
- `scripts/`: utilitários operacionais.

Em ambientes persistentes, use migrations; não altere tabelas manualmente. O `.env` de produção deve manter `N8N_DB_POSTGRESDB_DATABASE=n8n` e `N8N_DB_POSTGRESDB_SCHEMA=public`.
