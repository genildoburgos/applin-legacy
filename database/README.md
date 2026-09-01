# Database

Camada de persistência do projeto.

- `bootstrap/`: scripts executados somente na criação de um volume PostgreSQL.
- `migrations/`: alterações versionadas aplicadas pelo serviço `db-migrate`.
- `scripts/`: utilitários operacionais.

Em ambientes persistentes, use migrations; não altere tabelas manualmente.
