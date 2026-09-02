#!/usr/bin/env bash
set -euo pipefail

# Executado pela imagem PostgreSQL somente quando o data directory está vazio.
psql_args=(--username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --set ON_ERROR_STOP=1)
n8n_db="${N8N_DB_POSTGRESDB_DATABASE:-n8n}"
n8n_user="${N8N_DB_POSTGRESDB_USER:-n8n_user}"
n8n_password="${N8N_DB_POSTGRESDB_PASSWORD:-change-me-n8n-db-password}"

psql "${psql_args[@]}" \
  --set app_db="$POSTGRES_DB" \
  --set n8n_user="$n8n_user" \
  --set n8n_password="$n8n_password" \
  --set evolution_user="$EVOLUTION_DB_POSTGRESDB_USER" \
  --set evolution_password="$EVOLUTION_DB_POSTGRESDB_PASSWORD" <<'SQL'
SELECT format('CREATE ROLE %I LOGIN', :'n8n_user')
WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = :'n8n_user')
\gexec

SELECT format('CREATE ROLE %I LOGIN', :'evolution_user')
WHERE NOT EXISTS (SELECT FROM pg_roles WHERE rolname = :'evolution_user')
\gexec

ALTER ROLE :"n8n_user" PASSWORD :'n8n_password';
ALTER ROLE :"evolution_user" PASSWORD :'evolution_password';

CREATE SCHEMA IF NOT EXISTS evolution;
GRANT CONNECT ON DATABASE :"app_db" TO :"evolution_user";
GRANT USAGE, CREATE ON SCHEMA evolution TO :"evolution_user";
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA evolution TO :"evolution_user";
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA evolution TO :"evolution_user";
ALTER DEFAULT PRIVILEGES FOR ROLE :"evolution_user" IN SCHEMA evolution GRANT ALL PRIVILEGES ON TABLES TO :"evolution_user";
ALTER DEFAULT PRIVILEGES FOR ROLE :"evolution_user" IN SCHEMA evolution GRANT ALL PRIVILEGES ON SEQUENCES TO :"evolution_user";
SQL

# n8n usa um banco próprio e o schema public. O TEMPLATE template0 evita que a
# criação dependa de metadata antiga do template1, que pode ter collation
# incompatível após troca de imagem ou biblioteca do sistema operacional.
if [ "$n8n_db" = "$POSTGRES_DB" ]; then
  # Compatibilidade com instalações antigas que ainda apontam o n8n para app.
  psql "${psql_args[@]}" \
    --set app_db="$POSTGRES_DB" \
    --set n8n_user="$n8n_user" <<'SQL'
CREATE SCHEMA IF NOT EXISTS n8n;
GRANT CONNECT ON DATABASE :"app_db" TO :"n8n_user";
GRANT USAGE, CREATE ON SCHEMA n8n TO :"n8n_user";
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA n8n TO :"n8n_user";
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA n8n TO :"n8n_user";
ALTER DEFAULT PRIVILEGES FOR ROLE :"n8n_user" IN SCHEMA n8n GRANT ALL PRIVILEGES ON TABLES TO :"n8n_user";
ALTER DEFAULT PRIVILEGES FOR ROLE :"n8n_user" IN SCHEMA n8n GRANT ALL PRIVILEGES ON SEQUENCES TO :"n8n_user";
SQL
else
  psql --username "$POSTGRES_USER" --dbname postgres --set ON_ERROR_STOP=1 \
    --set n8n_db="$n8n_db" \
    --set n8n_user="$n8n_user" <<'SQL'
SELECT format('CREATE DATABASE %I OWNER %I TEMPLATE template0', :'n8n_db', :'n8n_user')
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = :'n8n_db')
\gexec

GRANT CONNECT ON DATABASE :"n8n_db" TO :"n8n_user";
SQL

  psql --username "$POSTGRES_USER" --dbname "$n8n_db" --set ON_ERROR_STOP=1 \
    --set n8n_user="$n8n_user" <<'SQL'
GRANT USAGE, CREATE ON SCHEMA public TO :"n8n_user";
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO :"n8n_user";
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO :"n8n_user";
SQL
fi
