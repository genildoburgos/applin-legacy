# Guia de Infraestrutura, Deploy e CI/CD

O ecossistema do Applin é 100% conteinerizado usando Docker. Isso garante que o motor backend (composto da API, Renderizador de PDF e Túnel de rede) rode exatamente do mesmo jeito na máquina do desenvolvedor e no servidor de produção (VPS).

## 1. Topologia do Ambiente

A infraestrutura é definida pelas configurações orquestradas via `docker-compose.yml`. Ambos os ambientes (local e produção) possuem **quatro serviços** isolados interagindo numa rede de ponte fechada (`internal-net`):

| # | Serviço | Container (Produção) | Imagem | Função |
|---|---------|---------------------|--------|--------|
| 1 | API Core | `applin-api` | `genildodocker/applin-api:latest` | Backend NestJS (Node 20 Alpine) |
| 2 | Gotenberg | `applin-gotenberg` | `gotenberg/gotenberg:8` | Chromium headless para renderização PDF |
| 3 | Docker Proxy | `applin-docker-proxy` | `tecnativa/docker-socket-proxy` | Proxy readonly do Docker socket |
| 4 | Cloudflare Tunnel | `applin-cloudflared` | `cloudflare/cloudflared:latest` | Túnel criptografado (substitui Nginx/SSL) |

### Detalhes dos Serviços

1.  **API Core (`applin-api`)**: Roda a imagem Node 20 Alpine (multi-stage build) via registro Docker Hub (`genildodocker/applin-api`). Configurada com limite de `384MB RAM` e `0.75 CPU`. Healthcheck via requisição HTTP a `/api` a cada 30s.
2.  **Gotenberg (`applin-gotenberg`)**: Servidor Chromium headless (versão 8) para renderização de currículos. Flags de configuração:
    - `--chromium-clear-cache` e `--chromium-clear-cookies` — anti-vazamento de memória entre renderizações
    - `--chromium-disable-javascript=false` — JavaScript **habilitado** (necessário para renderizar templates React)
    - `--libreoffice-disable-routes` e `--pdfengines-disable-routes` — desativa rotas não utilizadas
    - Configurado com `256MB` de shared memory (`shm_size`) e limite de `512MB RAM` / `1.0 CPU`
3.  **Docker Proxy (`applin-docker-proxy`)**: Proxy readonly do Docker Socket (imagem `tecnativa/docker-socket-proxy`). Expõe apenas informações de containers (`CONTAINERS=1`). Permite que a API leia métricas de infraestrutura sem acesso direto ao socket. Limite de `48MB RAM` / `0.15 CPU`.
4.  **Cloudflare Tunnel (`applin-cloudflared`)**: Em vez de expor portas (`80/443`) ou gerenciar SSL/Nginx na VPS, este container abre um túnel criptografado direto com a rede da Cloudflare, que atua como Firewall, Cache e CDN de borda. Depende do healthcheck da API para iniciar (`service_healthy`). Limite de `96MB RAM` / `0.25 CPU`.

### Rede e Isolamento

Todos os serviços se comunicam exclusivamente pela rede bridge interna `internal-net`. A API acessa o Gotenberg via hostname interno (`gotenberg:3000`) e o Docker Proxy via `docker-proxy:2375` (ou `applin-docker-proxy:2375` em produção). Nenhuma porta é exposta publicamente além do túnel Cloudflare.

---

## 2. Fluxo de CI/CD (Integração e Entrega Contínuas)

O pipeline é definido em `.github/workflows/api-ci.yml` e automatiza lint, build, testes e push da imagem Docker.

### Etapas do Pipeline

| Etapa | Trigger | Ação |
|-------|---------|------|
| **build-and-test** | Push ou PR em `main`/`developer` (paths: `apps/api/**`) | `npm ci` → `npm run lint` → `npm run build` → `npm run test` |
| **push_to_registry** | Push (merge) em `main` ou `developer` (somente) | Build multi-arch (QEMU/Buildx) → Push para Docker Hub |

### Regras de Tagging

*   **Branch `main` → Tag `latest`:** Qualquer merge na branch principal gera a imagem de **Produção Estável**.
*   **Branch `developer` → Tag `dev`:** Commits na área de homologação geram a tag `dev` para staging.
*   **Todas as branches → Tag `sha-<commit>`:** Toda build também recebe uma tag com o SHA do commit para rastreabilidade.
*   **Feature Branches (Ex: `micro-saas`):** Não disparam push automatizado — devem passar via Pull Request.

### Dockerfile (Multi-Stage Build)

```dockerfile
# Stage 1: Builder
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production
FROM node:20-alpine
RUN addgroup -g 1001 -S nodejs && adduser -S nestjs -u 1001 -G nodejs
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=builder /app/dist ./dist
RUN chown -R nestjs:nodejs /app
USER nestjs
EXPOSE 3000
CMD ["node", "dist/main"]
```

---

## 3. Arquivos de Configuração

| Arquivo | Ambiente | Descrição |
|---------|----------|-----------|
| `deploy/api/docker-compose.yml` | Local (Dev) | Builda a API localmente + levanta Gotenberg, Tunnel e Proxy |
| `deploy/api/image/docker-compose.yml` | Produção (VPS) | Puxa imagem do Docker Hub (`genildodocker/applin-api:${API_TAG:-latest}`) |
| `apps/api/Dockerfile` | Build | Multi-stage build da API NestJS |
| `.github/workflows/api-ci.yml` | CI/CD | Pipeline GitHub Actions |

---

## 4. Comandos Práticos do Dia-a-Dia

### A. Para Desenvolver Localmente
Para simular a arquitetura backend em sua própria máquina, execute (na raiz do projeto):
```bash
docker compose -f deploy/api/docker-compose.yml up -d --build
```
Isto builda a API com as dependências Node locais e levanta os 4 serviços. O frontend se conecta em `localhost:3000`.

### B. Para Atualizar o Servidor de Produção (VPS)
Sempre que uma nova build finalizar no Docker Hub (merge em `main`), entre no terminal da VPS e rode:
```bash
docker compose -f deploy/api/image/docker-compose.yml pull && docker compose -f deploy/api/image/docker-compose.yml up -d
```
O `pull` garante o download forçado da nova tag `latest`, enquanto o `up -d` reinicia os microserviços em background com downtime quase invisível.

### C. Para Verificar Saúde dos Containers
```bash
docker compose -f deploy/api/image/docker-compose.yml ps
docker logs applin-api --tail 50
```

---

## 5. Variáveis de Ambiente Relevantes à Infraestrutura

| Variável | Valor Padrão | Descrição |
|----------|-------------|-----------|
| `GOTENBERG_URL` | `http://localhost:3333` | URL interna do Gotenberg |
| `GOTENBERG_TIMEOUT_MS` | `20000` | Timeout base para renderização PDF |
| `GOTENBERG_IMAGE` | `gotenberg/gotenberg:8` | Imagem Docker do Gotenberg |
| `TUNNEL_TOKEN` | — | Token do Cloudflare Tunnel |
| `CLOUDFLARED_IMAGE` | `cloudflare/cloudflared:latest` | Imagem Docker do Cloudflared |
| `API_TAG` | `latest` | Tag da imagem da API no Docker Hub |
| `DOCKER_PROXY_URL` | `http://docker-proxy:2375` | URL do proxy Docker socket |
