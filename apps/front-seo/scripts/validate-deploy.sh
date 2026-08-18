#!/usr/bin/env bash

set -uo pipefail

BASE_URL="${BASE_URL:-http://127.0.0.1:3001}"
failures=0
tmp_dir="$(mktemp -d)"
trap 'rm -rf "$tmp_dir"' EXIT

pass() { printf '\033[32m✓\033[0m %s\n' "$1"; }
fail() { printf '\033[31m✗\033[0m %s\n' "$1"; failures=$((failures + 1)); }

check_status() {
  local name="$1" path="$2" expected="${3:-200}"
  local status
  status="$(curl -sS -o /dev/null -w '%{http_code}' "${BASE_URL}${path}" 2>/dev/null || true)"
  if [[ "$status" == "$expected" ]]; then pass "$name (HTTP $status)"; else fail "$name (esperado $expected, recebido ${status:-erro})"; fi
}

health_body="$(curl -fsS "${BASE_URL}/api/health" 2>/dev/null || true)"
if [[ "$health_body" =~ \"status\":\"ok\" ]] &&
   [[ "$health_body" =~ \"timestamp\":\"[0-9]{4}-[0-9]{2}-[0-9]{2}T ]] &&
   [[ "$health_body" =~ \"service\":\"front-seo\" ]]; then
  pass "Health check retorna JSON válido"
else
  fail "Health check não retornou o JSON esperado"
fi

check_status "Página principal" "/"
check_status "Imagem otimizada" "/_next/image?url=%2Fimages%2Flogo-full.png&w=640&q=75"
check_status "Página do blog" "/blog"

curl -sS -D "$tmp_dir/sitemap.headers" -o "$tmp_dir/sitemap.body" "${BASE_URL}/sitemap.xml" 2>/dev/null || true
if head -1 "$tmp_dir/sitemap.headers" | grep -q ' 200 ' &&
   grep -qi '^content-type:.*\(application\|text\)/xml' "$tmp_dir/sitemap.headers"; then
  pass "Sitemap XML"
else
  fail "Sitemap deve responder HTTP 200 com Content-Type XML"
fi

curl -sS -D "$tmp_dir/robots.headers" -o "$tmp_dir/robots.body" "${BASE_URL}/robots.txt" 2>/dev/null || true
if head -1 "$tmp_dir/robots.headers" | grep -q ' 200 ' && grep -qi '^content-type:.*text/plain' "$tmp_dir/robots.headers"; then
  pass "Robots.txt"
else
  fail "Robots.txt deve responder HTTP 200 com Content-Type text/plain"
fi

home_html="$(curl -fsS "${BASE_URL}/" 2>/dev/null || true)"
blog_html="$(curl -fsS "${BASE_URL}/blog" 2>/dev/null || true)"

if grep -Eqi '<link[^>]+rel=["'"']canonical["'"'][^>]+https://applin\.com\.br|<link[^>]+https://applin\.com\.br[^>]+rel=["'"']canonical' <<<"$home_html"; then
  pass "Canonical usa applin.com.br"
else
  fail "Canonical com domínio applin.com.br não encontrado"
fi

og_missing=0
for property in og:title og:description og:image; do
  grep -Eqi "<meta[^>]+property=[\"']${property}[\"'][^>]+content=[\"'][^\"']+" <<<"$blog_html" || og_missing=1
done
if (( og_missing == 0 )); then pass "Open Graph completo no blog"; else fail "Tags Open Graph incompletas no blog"; fi

if grep -Eqi 'googletagmanager\.com/gtag/js|gtag\(' <<<"$home_html"; then
  pass "Google Analytics carregado"
else
  fail "Script do Google Analytics não encontrado"
fi

container_health="$(docker inspect applin-front-seo --format='{{.State.Health.Status}}' 2>/dev/null || true)"
if [[ "$container_health" == "healthy" ]]; then pass "Container está healthy"; else fail "Container está ${container_health:-indisponível}"; fi

if (( failures > 0 )); then
  printf '\n\033[31m%d verificação(ões) falharam.\033[0m\n' "$failures"
  exit 1
fi

printf '\n\033[32mTodas as verificações passaram.\033[0m\n'
