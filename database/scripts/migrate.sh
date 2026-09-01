#!/usr/bin/env sh
set -eu

psql_base="psql --username=$POSTGRES_USER --dbname=$POSTGRES_DB --set=ON_ERROR_STOP=1"
$psql_base <<'SQL'
CREATE SCHEMA IF NOT EXISTS app_meta;
CREATE TABLE IF NOT EXISTS app_meta.schema_migrations (
  version text PRIMARY KEY,
  applied_at timestamptz NOT NULL DEFAULT now()
);
SQL

for file in /migrations/*.sql; do
  version=$(basename "$file" .sql)
  applied=$($psql_base --tuples-only --no-align --command="SELECT 1 FROM app_meta.schema_migrations WHERE version = '$version'")
  if [ "$applied" = "1" ]; then
    continue
  fi

  echo "Applying migration: $version"
  $psql_base --command="BEGIN" --file="$file" --command="INSERT INTO app_meta.schema_migrations(version) VALUES ('$version')" --command="COMMIT"
done
