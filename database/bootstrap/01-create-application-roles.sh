#!/usr/bin/env bash
set -euo pipefail

# Executado pela imagem PostgreSQL somente quando o data directory está vazio.
psql_args=(--username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --set ON_ERROR_STOP=1)

psql "${psql_args[@]}" \
  --set app_db="$POSTGRES_DB" \
  --set n8n_user="$N8N_DB_POSTGRESDB_USER" \
  --set n8n_password="$N8N_DB_POSTGRESDB_PASSWORD" \
  --set evolution_user="$EVOLUTION_DB_POSTGRESDB_USER" \
  --set evolution_password="$EVOLUTION_DB_POSTGRESDB_PASSWORD" <<'SQL'
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = :'n8n_user') THEN
    EXECUTE format('CREATE ROLE %I LOGIN', :'n8n_user');
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = :'evolution_user') THEN
    EXECUTE format('CREATE ROLE %I LOGIN', :'evolution_user');
  END IF;
END
$$;

ALTER ROLE :"n8n_user" PASSWORD :'n8n_password';
ALTER ROLE :"evolution_user" PASSWORD :'evolution_password';

CREATE SCHEMA IF NOT EXISTS n8n;
CREATE SCHEMA IF NOT EXISTS evolution;
GRANT CONNECT ON DATABASE :"app_db" TO :"n8n_user", :"evolution_user";
GRANT USAGE, CREATE ON SCHEMA n8n TO :"n8n_user";
GRANT USAGE, CREATE ON SCHEMA evolution TO :"evolution_user";
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA n8n TO :"n8n_user";
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA n8n TO :"n8n_user";
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA evolution TO :"evolution_user";
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA evolution TO :"evolution_user";
ALTER DEFAULT PRIVILEGES FOR ROLE :"n8n_user" IN SCHEMA n8n GRANT ALL PRIVILEGES ON TABLES TO :"n8n_user";
ALTER DEFAULT PRIVILEGES FOR ROLE :"n8n_user" IN SCHEMA n8n GRANT ALL PRIVILEGES ON SEQUENCES TO :"n8n_user";
ALTER DEFAULT PRIVILEGES FOR ROLE :"evolution_user" IN SCHEMA evolution GRANT ALL PRIVILEGES ON TABLES TO :"evolution_user";
ALTER DEFAULT PRIVILEGES FOR ROLE :"evolution_user" IN SCHEMA evolution GRANT ALL PRIVILEGES ON SEQUENCES TO :"evolution_user";
SQL
