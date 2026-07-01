#!/bin/bash
# =============================================================================
# Bootstrap da EC2 — Applin API
# Projeto: ${project_name} | Ambiente: ${environment} | Região: ${aws_region}
#
# Executado uma única vez no primeiro boot via cloud-init (user_data).
# Log completo em: /var/log/applin-bootstrap.log
# =============================================================================

set -euo pipefail
exec > >(tee /var/log/applin-bootstrap.log | logger -t applin-bootstrap -s 2>/dev/console) 2>&1

echo "=== [applin] Bootstrap iniciado: $(date --iso-8601=seconds) ==="

# ---------------------------------------------------------------------------
# 1. Cria Swap de 2GB — Crítico para evitar OOM Kill do Gotenberg em t4g.small
# ---------------------------------------------------------------------------
echo "--- [1/7] Configurando Swap de 2GB..."
if [ ! -f /swapfile ]; then
  dd if=/dev/zero of=/swapfile bs=128M count=16 status=progress
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile swap swap defaults 0 0' >> /etc/fstab
  # Otimiza swappiness: só usa swap quando realmente necessário (pressão de memória)
  echo 'vm.swappiness=10' >> /etc/sysctl.conf
  sysctl vm.swappiness=10
  echo "Swap ativo: $(swapon --show)"
else
  echo "Swap já existe, pulando criação."
fi

# ---------------------------------------------------------------------------
# 2. Atualiza sistema e instala dependências
# ---------------------------------------------------------------------------
echo "--- [2/7] Atualizando pacotes do sistema..."
dnf update -y --quiet
dnf install -y --quiet git curl jq

# ---------------------------------------------------------------------------
# 3. Instala Docker + plugin Compose
# ---------------------------------------------------------------------------
echo "--- [3/7] Instalando Docker..."
dnf install -y --quiet docker
systemctl enable docker --now

# Instala Docker Compose plugin (v2)
COMPOSE_VERSION="2.27.0"
ARCH=$(uname -m)
COMPOSE_ARCH="linux-$${ARCH}"
mkdir -p /usr/local/lib/docker/cli-plugins
curl -fsSL \
  "https://github.com/docker/compose/releases/download/v$${COMPOSE_VERSION}/docker-compose-$${COMPOSE_ARCH}" \
  -o /usr/local/lib/docker/cli-plugins/docker-compose
chmod +x /usr/local/lib/docker/cli-plugins/docker-compose

echo "Docker: $(docker --version)"
echo "Compose: $(docker compose version)"

# ---------------------------------------------------------------------------
# 4. Cria estrutura de diretórios do deploy
# ---------------------------------------------------------------------------
echo "--- [4/7] Criando diretório de deploy..."
DEPLOY_DIR="/opt/applin"
mkdir -p "$DEPLOY_DIR"
cd "$DEPLOY_DIR"

# ---------------------------------------------------------------------------
# 5. Faz pull de todos os segredos do SSM e gera o .env
# ---------------------------------------------------------------------------
echo "--- [5/7] Buscando segredos no SSM Parameter Store..."
SSM_PREFIX="/${project_name}/${environment}"

# Busca todos os parâmetros sob o prefixo (max 10 por chamada, pagina automaticamente)
fetch_ssm_params() {
  local next_token=""
  local params_json="[]"

  while true; do
    local args=(
      ssm get-parameters-by-path
      --path "$SSM_PREFIX"
      --with-decryption
      --region "${aws_region}"
      --output json
    )
    if [ -n "$next_token" ]; then
      args+=(--next-token "$next_token")
    fi

    local response
    response=$(aws "$${args[@]}")

    local page_params
    page_params=$(echo "$response" | jq '.Parameters')
    params_json=$(echo "$params_json $page_params" | jq -s 'add')

    next_token=$(echo "$response" | jq -r '.NextToken // empty')
    [ -z "$next_token" ] && break
  done

  echo "$params_json"
}

PARAMS=$(fetch_ssm_params)

# Gera o .env a partir dos parâmetros SSM
# Nome do parâmetro: /applin/prod/CHAVE → linha CHAVE=valor no .env
echo "# Gerado automaticamente pelo bootstrap da EC2 em $(date --iso-8601=seconds)" > "$DEPLOY_DIR/.env"
echo "$PARAMS" | jq -r '.[] | (.Name | split("/") | last) + "=" + .Value' >> "$DEPLOY_DIR/.env"

# Protege o .env contra leitura de outros usuários
chmod 600 "$DEPLOY_DIR/.env"

echo "Parâmetros carregados: $(echo "$PARAMS" | jq 'length')"

# Adiciona variáveis específicas da infra que não vêm do SSM
cat >> "$DEPLOY_DIR/.env" <<'EOF'
DOCKER_PROXY_URL=http://applin-docker-proxy:2375
GOTENBERG_IMAGE=gotenberg/gotenberg:8
CLOUDFLARED_IMAGE=cloudflare/cloudflared:latest
API_TAG=latest
EOF

# ---------------------------------------------------------------------------
# 6. Cria o docker-compose.yml de produção
# ---------------------------------------------------------------------------
echo "--- [6/7] Criando docker-compose.yml..."
cat > "$DEPLOY_DIR/docker-compose.yml" <<'COMPOSE'
services:
  api:
    image: genildodocker/applin-api:$${API_TAG:-latest}
    container_name: applin-api
    init: true
    restart: always
    user: root
    expose:
      - "3000"
    ports:
      - "127.0.0.1:3000:3000"
    env_file:
      - .env
    healthcheck:
      test:
        - CMD-SHELL
        - >
          node -e "const http=require('http');const req=http.request({host:'127.0.0.1',port:3000,path:'/api',timeout:2000},res=>{if(res.statusCode===200){process.exit(0);}process.exit(1);});req.on('error',()=>process.exit(1));req.end();"
      interval: 30s
      timeout: 5s
      retries: 5
      start_period: 20s
    mem_limit: 384m
    cpus: 0.75
    stop_grace_period: 20s
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
    environment:
      - DOCKER_PROXY_URL=http://applin-docker-proxy:2375
    networks:
      - internal-net

  gotenberg:
    image: $${GOTENBERG_IMAGE:-gotenberg/gotenberg:8}
    container_name: applin-gotenberg
    init: true
    restart: always
    expose:
      - "3000"
    shm_size: "256m"
    command:
      - "gotenberg"
      - "--api-port=3000"
      - "--libreoffice-disable-routes"
      - "--pdfengines-disable-routes"
      - "--chromium-clear-cache"
      - "--chromium-clear-cookies"
      - "--chromium-disable-javascript=false"
    mem_limit: 512m
    cpus: 1.0
    stop_grace_period: 20s
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
    networks:
      - internal-net

  tunnel:
    image: $${CLOUDFLARED_IMAGE:-cloudflare/cloudflared:latest}
    container_name: applin-cloudflared
    init: true
    restart: always
    command: tunnel run
    depends_on:
      api:
        condition: service_healthy
    environment:
      - TUNNEL_TOKEN=$${TUNNEL_TOKEN}
    mem_limit: 96m
    cpus: 0.25
    stop_grace_period: 15s
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
    networks:
      - internal-net

  docker-proxy:
    image: tecnativa/docker-socket-proxy
    container_name: applin-docker-proxy
    restart: always
    privileged: true
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
    environment:
      - CONTAINERS=1
    networks:
      - internal-net
    mem_limit: 48m
    cpus: 0.15

networks:
  internal-net:
    driver: bridge
COMPOSE

# ---------------------------------------------------------------------------
# 7. Inicia os containers
# ---------------------------------------------------------------------------
echo "--- [7/7] Iniciando containers..."
docker compose -f "$DEPLOY_DIR/docker-compose.yml" pull
docker compose -f "$DEPLOY_DIR/docker-compose.yml" up -d

echo ""
echo "=== [applin] Bootstrap concluído com sucesso: $(date --iso-8601=seconds) ==="
echo "=== Containers rodando:"
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Image}}"

# Configura script de atualização manual
cat > /usr/local/bin/applin-update <<'UPDATESCRIPT'
#!/bin/bash
# Atualiza a API Applin puxando nova imagem e reiniciando
set -euo pipefail
DEPLOY_DIR="/opt/applin"
echo "[applin-update] Puxando novas imagens..."
docker compose -f "$DEPLOY_DIR/docker-compose.yml" pull
echo "[applin-update] Reiniciando serviços..."
docker compose -f "$DEPLOY_DIR/docker-compose.yml" up -d
echo "[applin-update] Pronto!"
docker ps --format "table {{.Names}}\t{{.Status}}"
UPDATESCRIPT
chmod +x /usr/local/bin/applin-update

echo "=== Dica: use 'applin-update' para atualizar os containers manualmente. ==="
