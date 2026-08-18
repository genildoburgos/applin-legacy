# Design Document — Front SEO Docker Deploy

## Introdução

Este documento descreve a arquitetura técnica para containerização e deploy Docker da aplicação `apps/front-seo` (Next.js 16) na VPS de produção. O design segue os padrões já estabelecidos pela API (`apps/api`) — imagem multi-stage com `node:20-alpine`, usuário não-root, serviço no Docker Compose com limites de recursos, e pipeline GitHub Actions com `docker/metadata-action` para derivar tags. Não há ambiente de preview; o fluxo é único.

---

## Arquitetura Geral

```
┌─────────────────────────────────────────────────────────────────┐
│  GitHub Actions Pipeline                                         │
│                                                                  │
│  ┌──────────┐    ┌──────────────────┐    ┌───────────────────┐  │
│  │ validate │───▶│ push_to_registry │───▶│ deploy_to_vps     │  │
│  │lint/test │    │ build+push Hub   │    │ SSH pull+up --wait │  │
│  └──────────┘    └──────────────────┘    └───────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│  Docker Hub: genildodocker/applin-front-seo                      │
│  Tags: dev | latest | sha-<7chars>                               │
└─────────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│  VPS (/opt/applin) — docker-compose.yml                          │
│                                                                  │
│  ┌────────┐  ┌─────┐  ┌──────────┐  ┌────────┐  ┌──────────┐  │
│  │ tunnel │──│front│──│   api    │──│gotenberg│──│docker-prx │  │
│  └────────┘  └─────┘  └──────────┘  └────────┘  └──────────┘  │
│       ▲         │                                               │
│       │    internal-net                                          │
│       └─── applin.com.br → http://front:3000                    │
└─────────────────────────────────────────────────────────────────┘
```

---

## 1. Configuração Next.js Standalone

### 1.1 next.config.ts

Adicionar a propriedade `output: "standalone"` à configuração existente. Isso instrui o Next.js a gerar em `.next/standalone` um servidor Node.js independente com todas as dependências embutidas, eliminando a necessidade de `node_modules` na imagem final.

```typescript
// apps/front-seo/next.config.ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  // ... demais configurações existentes
};

export default nextConfig;
```

### 1.2 package.json — Dependência Sharp

Adicionar `sharp` como dependência de produção para otimização de imagens em runtime:

```json
{
  "dependencies": {
    "sharp": "^0.33.0"
  }
}
```

O `sharp` é necessário porque o Next.js em modo standalone requer a biblioteca nativa para o endpoint `/_next/image`.

---

## 2. Dockerfile Multi-Stage

### Arquitetura de Stages

```
┌────────────────────┐     ┌────────────────────┐     ┌────────────────────┐
│   Stage: deps      │     │   Stage: builder   │     │   Stage: runner    │
│   node:20-alpine   │────▶│   node:20-alpine   │────▶│   node:20-alpine   │
│                    │     │                    │     │                    │
│ • COPY package*    │     │ • COPY source      │     │ • Usuário nextjs   │
│ • npm ci           │     │ • ARG NEXT_PUBLIC_* │     │ • COPY standalone  │
│                    │     │ • ENV NEXT_PUBLIC_* │     │ • COPY public      │
│                    │     │ • npm run build     │     │ • COPY .next/static│
│                    │     │                    │     │ • node server.js   │
└────────────────────┘     └────────────────────┘     └────────────────────┘
```

### Dockerfile Completo

```dockerfile
# ============================================
# Stage 1: Instalação de dependências
# ============================================
FROM node:20-alpine AS deps

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# ============================================
# Stage 2: Build da aplicação
# ============================================
FROM node:20-alpine AS builder

WORKDIR /app

# Build arguments para variáveis client-side
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_GA_MEASUREMENT_ID
ARG NEXT_PUBLIC_MICRO_SAAS_PRICE
ARG NEXT_PUBLIC_MICRO_SAAS_PRICE_USD
ARG NEXT_PUBLIC_DEBUG_MODE
ARG NEXT_PUBLIC_OFFER_COMPLETE_PRICE_BRL
ARG NEXT_PUBLIC_OFFER_COMPLETE_PRICE_USD
ARG NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_BRL
ARG NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_USD
ARG NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_BRL
ARG NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_USD

# Fixar como ENV para que estejam disponíveis durante npm run build
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_GA_MEASUREMENT_ID=$NEXT_PUBLIC_GA_MEASUREMENT_ID
ENV NEXT_PUBLIC_MICRO_SAAS_PRICE=$NEXT_PUBLIC_MICRO_SAAS_PRICE
ENV NEXT_PUBLIC_MICRO_SAAS_PRICE_USD=$NEXT_PUBLIC_MICRO_SAAS_PRICE_USD
ENV NEXT_PUBLIC_DEBUG_MODE=$NEXT_PUBLIC_DEBUG_MODE
ENV NEXT_PUBLIC_OFFER_COMPLETE_PRICE_BRL=$NEXT_PUBLIC_OFFER_COMPLETE_PRICE_BRL
ENV NEXT_PUBLIC_OFFER_COMPLETE_PRICE_USD=$NEXT_PUBLIC_OFFER_COMPLETE_PRICE_USD
ENV NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_BRL=$NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_BRL
ENV NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_USD=$NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_USD
ENV NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_BRL=$NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_BRL
ENV NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_USD=$NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_USD

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

# ============================================
# Stage 3: Imagem de produção (runner)
# ============================================
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# Criar grupo e usuário não-root
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001 -G nodejs

# Copiar assets públicos
COPY --from=builder /app/public ./public

# Copiar output standalone e static
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "server.js"]
```

### Decisões de Design

| Decisão | Justificativa |
|---------|---------------|
| 3 stages (deps → builder → runner) | Separar instalação de deps do build permite cache mais granular. Se só o código muda, a layer de deps é reusada. |
| `npm ci` na stage deps | Instalação determinística e mais rápida que `npm install`. |
| ARG → ENV antes do build | Variáveis `NEXT_PUBLIC_*` são inlined no bundle client-side durante build. Devem estar disponíveis como ENV no momento do `npm run build`. |
| 11 variáveis NEXT_PUBLIC_* | Cobrindo todas realmente usadas no código: API_URL, GA, preços BRL/USD, debug, e 6 variáveis de ofertas (billing.ts). |
| Usuário `nextjs` UID 1001 | Segurança — processo nunca roda como root. Mesmo UID padrão usado em imagens oficiais Next.js. |
| `HOSTNAME=0.0.0.0` | Necessário para que o servidor aceite conexões de fora do container (ex: Cloudflare Tunnel via rede Docker). |
| Apenas `server.js` + `public` + `.next/static` | Imagem final mínima (~150 MB) sem `node_modules` completo. |
| Sem segredos na imagem | Nenhuma variável de API, AWS, MP, Stripe, SES ou Gemini é incluída. `API_BASE_URL` é injetada em runtime via Compose. |

---

## 3. .dockerignore

```dockerignore
# Dependências (instaladas no build)
node_modules
npm-debug.log*

# Build anterior
.next
out
.tsbuildinfo

# Git e CI/CD
.git
.gitignore
.github

# Environment (injetado via build-arg ou runtime)
.env
.env.*
!.env.example

# Testes e cobertura
coverage
.nyc_output
__tests__

# IDE e OS
.vscode
.idea
*.swp
*.swo
.DS_Store
Thumbs.db

# Documentação
*.md

# Docker (evitar recursão)
Dockerfile
.dockerignore
docker-compose*.yml
```

---

## 4. Pipeline CI/CD — Estrutura de Jobs

### Fluxo Condicional (espelhando api-ci.yml)

```
                    ┌─────────────────────────────────┐
                    │         Trigger Event            │
                    └────────┬────────────────┬───────┘
                             │                │
                    PR opened/updated    push (main|developer)
                             │                │
                             ▼                ▼
                    ┌────────────────┐ ┌────────────────┐
                    │   validate     │ │   validate     │
                    │ lint+test+build│ │ lint+test+build│
                    └────────────────┘ └───────┬────────┘
                             │                 │
                          FIM ✓                ▼
                                      ┌─────────────────────┐
                                      │ push_to_registry    │
                                      │ build + push Hub    │
                                      │ (main OR developer) │
                                      └───────┬─────────────┘
                                              │
                                              ▼
                                      ┌────────────────────┐
                                      │ deploy_to_vps      │
                                      │ (only main push)   │
                                      └────────────────────┘
```

### Estratégia de Tags (idêntica à API)

| Branch | Ação | Tags Aplicadas |
|--------|------|----------------|
| `developer` (push) | Build e push da imagem | `dev`, `sha-<7chars>` |
| `main` (push) | Build e push da imagem | `latest`, `sha-<7chars>` |
| PR | Apenas validação | Nenhuma (sem build Docker) |

### Promoção via Build em `main` (mesmo padrão da API)

A API reconstrói a imagem em cada branch (developer e main) utilizando `docker/metadata-action` para derivar as tags. O front-seo segue o mesmo padrão — sem retag entre branches. Isso simplifica o workflow e garante que a imagem `latest` seja sempre construída a partir do código na branch `main`.

### Workflow YAML — Estrutura

```yaml
name: Front SEO CI

on:
  push:
    branches: [main, developer]
    paths: ["apps/front-seo/**", ".github/workflows/front-seo-ci.yml"]
  pull_request:
    branches: [main, developer]
    paths: ["apps/front-seo/**", ".github/workflows/front-seo-ci.yml"]
  workflow_dispatch:
    inputs:
      deploy:
        description: "Executar deploy na VPS"
        required: false
        default: "false"
        type: choice
        options: ["false", "true"]

jobs:
  validate:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: ./apps/front-seo
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: npm
          cache-dependency-path: ./apps/front-seo/package-lock.json
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build

  push_to_registry:
    name: Build and Push Docker Image
    needs: validate
    runs-on: ubuntu-latest
    if: github.event_name == 'push' && (github.ref == 'refs/heads/main' || github.ref == 'refs/heads/developer')
    steps:
      - uses: actions/checkout@v4
      - uses: docker/setup-buildx-action@v3
      - uses: docker/login-action@v3
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}
      - name: Extract metadata (tags, labels) for Docker
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: genildodocker/applin-front-seo
          tags: |
            type=raw,value=latest,enable=${{ github.ref == 'refs/heads/main' }}
            type=raw,value=dev,enable=${{ github.ref == 'refs/heads/developer' }}
            type=sha,prefix=sha-
      - uses: docker/build-push-action@v5
        with:
          context: ./apps/front-seo
          file: ./apps/front-seo/Dockerfile
          push: true
          platforms: linux/amd64
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          build-args: |
            NEXT_PUBLIC_API_URL=${{ secrets.NEXT_PUBLIC_API_URL }}
            NEXT_PUBLIC_GA_MEASUREMENT_ID=${{ secrets.NEXT_PUBLIC_GA_MEASUREMENT_ID }}
            NEXT_PUBLIC_MICRO_SAAS_PRICE=${{ secrets.NEXT_PUBLIC_MICRO_SAAS_PRICE }}
            NEXT_PUBLIC_MICRO_SAAS_PRICE_USD=${{ secrets.NEXT_PUBLIC_MICRO_SAAS_PRICE_USD }}
            NEXT_PUBLIC_DEBUG_MODE=${{ secrets.NEXT_PUBLIC_DEBUG_MODE }}
            NEXT_PUBLIC_OFFER_COMPLETE_PRICE_BRL=${{ secrets.NEXT_PUBLIC_OFFER_COMPLETE_PRICE_BRL }}
            NEXT_PUBLIC_OFFER_COMPLETE_PRICE_USD=${{ secrets.NEXT_PUBLIC_OFFER_COMPLETE_PRICE_USD }}
            NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_BRL=${{ secrets.NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_BRL }}
            NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_USD=${{ secrets.NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_USD }}
            NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_BRL=${{ secrets.NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_BRL }}
            NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_USD=${{ secrets.NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_USD }}
          cache-from: type=gha
          cache-to: type=gha,mode=max

  deploy_to_vps:
    name: Deploy to VPS
    needs: push_to_registry
    runs-on: ubuntu-latest
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    steps:
      - name: SSH into VPS and deploy
        uses: appleboy/ssh-action@v1.0.3
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USERNAME }}
          key: ${{ secrets.VPS_SSH_KEY }}
          script: |
            cd /opt/applin
            docker compose pull front
            docker compose up -d --wait --wait-timeout 90 front
```

**Nota:** O deploy via `workflow_dispatch` com flag `deploy=true` segue a mesma lógica: se acionado manualmente e `deploy == 'true'`, executa o deploy independente da branch. A condição do job pode ser ajustada para:
```yaml
if: |
  (github.event_name == 'push' && github.ref == 'refs/heads/main') ||
  (github.event_name == 'workflow_dispatch' && github.event.inputs.deploy == 'true')
```

---

## 5. Docker Compose — Serviço `front`

### Definição Completa

```yaml
  front:
    image: genildodocker/applin-front-seo:${FRONT_TAG:-latest}
    container_name: applin-front-seo
    init: true
    restart: unless-stopped
    expose:
      - "3000"
    ports:
      - "127.0.0.1:3001:3000"
    environment:
      - API_BASE_URL=http://api:3000
    healthcheck:
      test:
        - CMD-SHELL
        - >
          node -e "const http=require('http');const req=http.request({host:'127.0.0.1',port:3000,path:'/api/health',timeout:2000},res=>{if(res.statusCode===200){process.exit(0);}process.exit(1);});req.on('error',()=>process.exit(1));req.end();"
      interval: 30s
      timeout: 5s
      retries: 5
      start_period: 30s
    mem_limit: 768m
    cpus: "0.75"
    stop_grace_period: 20s
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
    networks:
      - internal-net
```

### Decisões de Design

| Decisão | Justificativa |
|---------|---------------|
| Serviço `front`, container `applin-front-seo` | O nome de serviço `front` é usado para resolução DNS na rede Docker — Cloudflare Tunnel aponta para `http://front:3000`. O container_name segue o padrão de nomenclatura `applin-*` dos demais serviços. |
| `restart: unless-stopped` | Diferente de `always` (usado na API), permite parar manualmente para manutenção sem auto-restart. Adequado para serviço em validação. |
| Health check via Node.js inline | Evita instalar `curl`/`wget` na imagem Alpine. Mesmo padrão usado pelos serviços existentes (`api`, `applin-app`). |
| `127.0.0.1:3001:3000` | Porta local para testes antes de ativar Cloudflare Tunnel. Não exposta externamente. |
| `init: true` | Tini como PID 1 para coleta adequada de processos zumbi. |
| `FRONT_TAG` variável | Permite rollback via `FRONT_TAG=sha-abc1234 docker compose up -d front`. |
| `API_BASE_URL=http://api:3000` | Variável runtime para chamadas server-side do Next.js à API, sem expor segredos. |
| `mem_limit: 768m`, `cpus: "0.75"` | Recursos proporcionais ao front-seo (Next.js com otimização de imagens via sharp requer mais memória que a API). |
| Health check NÃO reinicia container | O Docker health check apenas marca o container como `unhealthy`. Ele NÃO causa restart. O restart ocorre apenas via OOM kill ou crash do processo. |

---

## 6. Health Check — Endpoint `/api/health`

### Implementação

```typescript
// apps/front-seo/src/app/api/health/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'front-seo',
    },
    { status: 200 }
  );
}
```

### Comportamento

- Responde HTTP 200 com JSON quando o servidor Next.js está operacional.
- Não depende de serviços externos (sem chamadas à API, banco, etc.).
- Usado pelo Docker health check e potencialmente por monitoring externo.
- Path `/api/health` segue convenção RESTful e não conflita com rotas existentes.

---

## 7. Estratégia de Ativação e Rollback

### Fluxo de Promoção

```
developer branch                    main branch
     │                                   │
     ▼                                   ▼
 build + push                      build + push
 tag: dev, sha-xxx                 tag: latest, sha-yyy
     │                                   │
     ▼                                   ▼
 (staging/testes)                  VPS: deploy automático
                                   docker compose up --wait
```

### Procedimento de Ativação

1. **Fase paralela**: Serviço `front` roda na VPS acessível apenas em `127.0.0.1:3001`. Vercel continua servindo `applin.com.br`.
2. **Validação local**: Executar checklist pós-deploy via porta 3001.
3. **Switchover**: Alterar configuração do Cloudflare Tunnel: `applin.com.br → http://front:3000`.
4. **Monitoramento**: Acompanhar logs e métricas por 30 minutos.

### Procedimento de Rollback

| Cenário | Ação | Tempo estimado |
|---------|------|----------------|
| Falha crítica após switchover | Reverter Cloudflare Tunnel para Vercel | < 2 min |
| Bug na versão latest | `FRONT_TAG=sha-<anterior> docker compose up -d --wait --wait-timeout 90 front` | < 2 min |
| Problema persistente | Remover serviço `front` do compose, manter Vercel | < 5 min |

---

## 8. Deploy — Comandos SSH e Estrutura no VPS

### Estrutura de Diretórios

```
/opt/applin/
├── docker-compose.yml          # Compose de produção
├── .env                        # Variáveis de ambiente (FRONT_TAG, API_TAG, etc.)
└── (volumes e logs gerenciados pelo Docker)
```

### Sequência de Deploy

```bash
# Executado via SSH pelo GitHub Actions
cd /opt/applin
docker compose pull front
docker compose up -d --wait --wait-timeout 90 front
```

O flag `--wait` faz com que o comando só retorne após o container atingir o status `healthy` (conforme health check). O `--wait-timeout 90` define timeout de 90 segundos — se o container não ficar healthy nesse período, o comando falha e o job de deploy falha.

### Validação Automática Pós-Deploy

O health check do Docker Compose garante que o container só é considerado healthy após responder HTTP 200 em `/api/health`. Se falhar após 5 retries, o container é marcado como unhealthy — porém NÃO é reiniciado automaticamente pelo Docker. Um container unhealthy requer intervenção manual ou monitoramento externo. O restart automático ocorre apenas quando o processo Node.js crasheia (exit code ≠ 0) ou é morto por OOM.

---

## 9. Checklist de Validação Pós-Deploy

| # | Verificação | Comando/URL | Esperado |
|---|-------------|-------------|----------|
| 1 | Health check | `curl http://127.0.0.1:3001/api/health` | 200 + JSON |
| 2 | Página principal | `curl -I http://127.0.0.1:3001/` | 200 |
| 3 | Imagem otimizada | `curl -I http://127.0.0.1:3001/_next/image?url=...&w=640&q=75` | 200 |
| 4 | Blog | `curl -I http://127.0.0.1:3001/blog` | 200 |
| 5 | Sitemap | `curl http://127.0.0.1:3001/sitemap.xml` | 200 + XML |
| 6 | Robots.txt | `curl http://127.0.0.1:3001/robots.txt` | 200 + text/plain |
| 7 | Canonical | `curl http://127.0.0.1:3001/ \| grep canonical` | `applin.com.br` |
| 8 | Open Graph | `curl http://127.0.0.1:3001/blog/... \| grep og:title` | Presente |
| 9 | Analytics | `curl http://127.0.0.1:3001/ \| grep gtag` | Script GA presente |
| 10 | Container status | `docker inspect applin-front-seo --format='{{.State.Health.Status}}'` | `healthy` |
| 11 | Logs | `docker logs applin-front-seo --tail 20` | Sem erros críticos |
| 12 | Recursos | `docker stats applin-front-seo --no-stream` | < 768 MB, < 0.75 CPU |

---

## 10. Modelo de Dados e Interfaces

### Variáveis de Ambiente (Build-time)

| Variável | Tipo | Descrição |
|----------|------|-----------|
| `NEXT_PUBLIC_API_URL` | string | URL da API backend (client-side) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | string | ID do Google Analytics |
| `NEXT_PUBLIC_MICRO_SAAS_PRICE` | string | Preço BRL formatado |
| `NEXT_PUBLIC_MICRO_SAAS_PRICE_USD` | string | Preço USD formatado |
| `NEXT_PUBLIC_DEBUG_MODE` | string | Flag de debug client-side |
| `NEXT_PUBLIC_OFFER_COMPLETE_PRICE_BRL` | string | Preço BRL do kit completo |
| `NEXT_PUBLIC_OFFER_COMPLETE_PRICE_USD` | string | Preço USD do kit completo |
| `NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_BRL` | string | Preço BRL do PDF avulso |
| `NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_USD` | string | Preço USD do PDF avulso |
| `NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_BRL` | string | Preço BRL do pacote entrevista |
| `NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_USD` | string | Preço USD do pacote entrevista |

### Variáveis de Ambiente (Runtime — Compose)

| Variável | Tipo | Default | Descrição |
|----------|------|---------|-----------|
| `FRONT_TAG` | string | `latest` | Tag da imagem Docker a usar |
| `API_BASE_URL` | string | `http://api:3000` | URL interna da API para chamadas server-side |

### Interface do Health Check

```typescript
interface HealthResponse {
  status: 'ok';
  timestamp: string; // ISO 8601
  service: 'front-seo';
}
```

---

## 11. Tratamento de Erros

| Cenário | Comportamento | Recuperação |
|---------|---------------|-------------|
| Build Docker falha | Pipeline para, imagem não é publicada | Fix no código, novo push |
| Health check falha (5x) | Container marcado `unhealthy` — NÃO reinicia automaticamente | Investigar via `docker logs applin-front-seo`; restart manual com `docker compose restart front` ou rollback de tag |
| Memória excede 768 MB | OOM killer encerra processo | Docker reinicia container via política `unless-stopped` |
| Processo Node.js crasheia (exit ≠ 0) | Container para | Docker reinicia container via política `unless-stopped` |
| SSH deploy falha | Job deploy_to_vps falha | Re-run manual ou fix de conectividade |
| `--wait-timeout 90` excedido | Comando `docker compose up` retorna erro | Container fica rodando mas unhealthy; investigar logs |
| Cloudflare Tunnel sem resposta | Timeout no domínio público | Rollback para Vercel |

---

## Correctness Properties

*Uma propriedade é uma característica ou comportamento que deve ser verdadeiro em todas as execuções válidas de um sistema — essencialmente, uma declaração formal sobre o que o sistema deve fazer.*

### Property 1: Tags canônicas contêm domínio correto

*Para qualquer* página SEO servida pelo Front_SEO, a tag `<link rel="canonical">` no HTML retornado SHALL conter o domínio `https://applin.com.br` como prefixo.

**Validates: Requirements 7.5**

### Property 2: Páginas de conteúdo incluem metadados Open Graph

*Para qualquer* página de conteúdo (blog, landing pages SEO) servida pelo Front_SEO, o HTML retornado SHALL conter as meta tags `og:title`, `og:description` e `og:image` com valores não-vazios.

**Validates: Requirements 7.6**

### Property 3: Health check retorna resposta válida quando servidor está operacional

*Para qualquer* requisição GET ao endpoint `/api/health` quando o servidor Next.js está rodando, a resposta SHALL ter status 200 e body JSON contendo `status: "ok"`, um `timestamp` ISO 8601 válido, e `service: "front-seo"`.

**Validates: Requirements 5.8, 6.1**

