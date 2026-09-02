# Documentação do Sistema: Infraestrutura e Operações — Applin

## O que é o Applin?
O **Applin** é uma plataforma Micro-SaaS transacional de otimização de currículos para sistemas de recrutamento automatizados (ATS). A plataforma permite que os candidatos adaptem seus perfis profissionais a vagas de emprego específicas em tempo real, utilizando Inteligência Artificial (Google Gemini) para injetar competências e formatar o currículo sem adulterar ou inventar dados factuais.

## Modelo de Negócios (Single-Checkout Transacional)
O Applin opera em um modelo transacional puro por uso (**single-checkout**), reduzindo fricção ao máximo e evitando planos de assinatura ou mensalidades recorrentes:
1.  **Geração e Preview Gratuitos:** O usuário acessa a plataforma em `/canvas`, informa seu e-mail, envia seu currículo (via arquivo PDF/DOCX ou texto) e a descrição da vaga desejada. A IA otimiza o currículo em tempo real e exibe uma prévia visual interativa (Template Harvard) junto com um score básico de compatibilidade ATS.
2.  **Paywall de Desbloqueio (R$ 19,00):** Detalhes da análise (palavras-chave ausentes, sugestões de melhoria em seções) são exibidos borrados sob um paywall. O usuário realiza um pagamento único configurável via variável `BILLING_MICRO_SAAS_PRICE` (valor atual R$ 19,00, Mercado Pago — Pix ou Cartão).
3.  **Entrega Automatizada e Régua:** O webhook do Mercado Pago valida a assinatura da transação, renderiza o PDF (via Gotenberg), compila o DOCX e faz o upload para um bucket privado S3 (com validade de link assinado por 7 dias), entregando os links ao e-mail do usuário via **Amazon SES**. Caso o usuário não conclua a compra, ele entra em uma régua de e-mails de recuperação de paywall (5 e-mails automatizados).

---

## Sumário
- [Guia de Infraestrutura, Deploy e CI/CD](#guia-de-infraestrutura-deploy-e-cicd)
- [Sistema de Monitoramento e Métricas](#sistema-de-monitoramento-e-métricas)
- [Painel de Administração e Métricas (Applin)](#painel-de-administração-e-métricas-applin)

---

## Operação e Infraestrutura

Guia de Infraestrutura, Deploy e CI/CD

## Guia de Infraestrutura, Deploy e CI/CD

O ecossistema do Applin é 100% conteinerizado usando Docker. Isso garante que o motor backend (composto da API, Renderizador de PDF e Túnel de rede) rode exatamente do mesmo jeito na máquina do desenvolvedor e no servidor de produção (VPS).

### 1. Topologia do Ambiente

A infraestrutura é definida pelas configurações orquestradas via `homolog/docker-compose.yml` na homologação da VPS e `docker-compose.yml` na produção. Cada ambiente possui serviços isolados interagindo numa rede de ponte fechada (`internal-net`). A homologação não replica toda a infraestrutura de produção: usa somente os containers necessários para validar o frontend, a API, a geração de PDF, o cache e o acesso pelo Cloudflare Tunnel.

| # | Serviço | Imagem | Função |
|---|---------|--------|--------|
| 1 | Frontend | `genildodocker/applin-front-seo:latest` ou build local | BFF e frontend Next.js |
| 2 | API Core | `genildodocker/applin-api:latest` ou build local | Backend NestJS (Node 20 Alpine) |
| 3 | Gotenberg | `gotenberg/gotenberg:8.36.0` | Chromium headless para renderização PDF |
| 4 | Docker Proxy | `tecnativa/docker-socket-proxy:v0.5.0` | Proxy readonly do Docker socket |
| 5 | Cloudflare Tunnel | `cloudflare/cloudflared:2026.8.3` | Túnel criptografado (substitui Nginx/SSL) |
| 6 | PostgreSQL | `pgvector/pgvector:0.8.6-pg15-bookworm` | Banco de dados compartilhado (bancos dedicados para n8n e aplicações) |
| 7 | Redis | `redis:7.4.11-alpine` | Cache compartilhado (reutilizável por API, n8n, Evolution) |
| 8 | Evolution API | `evoapicloud/evolution-api:v2.3.7` | API WhatsApp (imagem oficial Evolution) |
| 9 | n8n-main | `n8nio/n8n:2.38.1` | Editor, webhooks e execução dos workflows em modo single-main |

Na homologação, a topologia é reduzida aos serviços `front`, `api`, `gotenberg`,
`redis` e `tunnel`. Postgres, migrations, n8n, Evolution API e Docker Socket Proxy
continuam disponíveis somente nos ambientes que precisam deles.

#### Detalhes dos Serviços

1.  **API Core (`api`)**: Roda a imagem Node 20 Alpine (multi-stage build) via registro Docker Hub (`genildodocker/applin-api`) ou build local. Configurada com limite de `768MB RAM` e `0.75 CPU`. Healthcheck via requisição HTTP a `/health` a cada 30s.
2.  **Gotenberg (`applin-gotenberg`)**: Servidor Chromium headless (versão 8) para renderização de currículos. Flags de configuração:
    - `--chromium-clear-cache` e `--chromium-clear-cookies` — anti-vazamento de memória entre renderizações
    - `--chromium-disable-javascript=false` — JavaScript **habilitado** (necessário para renderizar templates React)
    - `--libreoffice-disable-routes` e `--pdfengines-disable-routes` — desativa rotas não utilizadas
    - Configurado com `256MB` de shared memory (`shm_size`) e limite de `512MB RAM` / `1.0 CPU`
3.  **Docker Proxy (`docker-proxy`)**: Proxy readonly do Docker Socket (imagem `tecnativa/docker-socket-proxy`). Expõe apenas informações de containers (`CONTAINERS=1`). Permite que a API leia métricas de infraestrutura sem acesso direto ao socket. Limite de `48MB RAM` / `0.15 CPU`.
4.  **Cloudflare Tunnel (`tunnel`)**: Em vez de expor portas (`80/443`) ou gerenciar SSL/Nginx na VPS, este container abre um túnel criptografado direto com a rede da Cloudflare, que atua como Firewall, Cache e CDN de borda. Depende do healthcheck da API para iniciar (`service_healthy`). Limite de `96MB RAM` / `0.25 CPU`.

#### Escalabilidade e isolamento

Os serviços não definem `container_name`, permitindo criar réplicas com `docker compose up --scale api=2`. O DNS interno continua usando o nome do serviço, como `api:3000` e `docker-proxy:2375`.

#### Rede e Isolamento

Todos os serviços se comunicam exclusivamente pela rede bridge interna `internal-net`. A API acessa o Gotenberg via hostname interno (`gotenberg:3000`) e o Docker Proxy via `docker-proxy:2375` (ou `applin-docker-proxy:2375` em produção). Nenhuma porta é exposta publicamente além do túnel Cloudflare.

---

### 1.1 Serviços compartilhados (PostgreSQL e Redis) e Evolution API

O PostgreSQL e o Redis são serviços de infraestrutura **genéricos e compartilhados**, propositalmente nomeados `postgres` e `redis` para serem reutilizados por múltiplos consumidores (a própria API do Applin, o n8n, a Evolution API, etc.). As imagens de infraestrutura são fixadas por versão para evitar atualizações silenciosas; PostgreSQL e Redis permanecem na mesma major/minor atual.

#### Serviços adicionados

| Serviço | Imagem | Rede | Volume | Exposição |
|---------|--------|------|--------|-----------|
| `postgres` | `pgvector/pgvector:0.8.6-pg15-bookworm` | `internal-net` | `postgres_data` → `/var/lib/postgresql/data` | interna em produção; `5432:5432` em dev |
| `redis` | `redis:7.4.11-alpine` | `internal-net` | `redis_data` → `/data` | interna em produção; `6379:6379` em dev |
| `evolution-api` | `evoapicloud/evolution-api:v2.3.7` | `internal-net` | `evolution_instances` → `/evolution/instances` | interna (`expose: 8080`) em produção; `8080:8080` em dev |
| `n8n-main` | `n8nio/n8n:2.38.1` | `internal-net` | `n8n_data` → `/home/node/.n8n` | interna; publicada pelo Cloudflare Tunnel |

- `evolution-api` só sobe após `postgres` e `redis` ficarem `service_healthy`.
- `n8n-main` usa execução regular/single-main no banco PostgreSQL dedicado `n8n`, com o schema `public`; o Redis compartilhado permanece disponível para a API e a Evolution API.
- A pipeline `.github/workflows/infra-deploy.yml` atualiza apenas serviços stateless/suporte; PostgreSQL e Redis não entram no pull automático.
- Todos os serviços seguem os anchors `x-service-defaults` (init, restart, logging, `internal-net`) e `x-healthcheck` já usados pelo Applin, com `mem_limit`/`cpus` próprios.
- Em produção os serviços **não** expõem portas ao host; o acesso externo deve passar pelo Cloudflare Tunnel. Em dev, as portas `5432`, `6379` e `8080` são publicadas para facilitar testes locais.

#### Reutilização por outros consumidores

- **PostgreSQL:** use um banco dedicado por consumidor no mesmo serviço `postgres`. A Evolution API usa o banco `app` com `?schema=evolution`; o n8n usa o banco `n8n` próprio com o schema `public`.
- **Redis:** use um índice lógico (`/0`..`/15`) ou um `PREFIX_KEY` por consumidor. A Evolution API usa `redis://redis:6379/6` com prefixo `evolution`.

#### Armazenamento de mídia (S3)

A Evolution API armazena a mídia das mensagens do WhatsApp em um bucket S3 **privado e dedicado**, provisionado via Terraform (`terraform/s3.tf`, recurso `evolution_bucket`). O bucket:

- É sempre privado (public access block total); o acesso ocorre pela própria Evolution via credenciais/URLs presigned, nunca por leitura pública.
- Usa `BucketOwnerEnforced`, criptografia `AES256` e a mesma flag `enable_s3_versioning` dos demais buckets.
- Tem lifecycle para abortar uploads multipart incompletos e, opcionalmente, expirar a mídia via `evolution_media_retention_days` (`0` = sem expiração).

Variáveis Terraform relevantes: `enable_evolution_bucket` (default `true`), `evolution_bucket_name` e `evolution_media_retention_days`. Saídas: `evolution_bucket_name` e `evolution_bucket_arn`.

No `.env`, a Evolution consome o bucket pelas variáveis oficiais `S3_*` (`S3_ENABLED`, `S3_BUCKET`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_ENDPOINT`, `S3_PORT`, `S3_USE_SSL`, `S3_REGION`). Para AWS S3, o endpoint é `s3.<region>.amazonaws.com` com porta `443` e SSL habilitado.

#### Hostnames internos

Os consumidores alcançam as dependências pelos nomes de serviço na `internal-net`:

- PostgreSQL: `postgres:5432`
- Redis: `redis:6379`

#### Variáveis de ambiente

As variáveis vivem no mesmo `.env` da raiz (carregado via `env_file`), nas seções **Redis**, **PostgreSQL** e **Evolution Api** do `.env.example`. Os nomes das variáveis da Evolution seguem os oficiais; apenas os hosts apontam para os serviços genéricos do Compose.

| Variável | Padrão | Descrição |
|----------|--------|-----------|
| `POSTGRES_IMAGE` | `pgvector/pgvector:0.8.6-pg15-bookworm` | Imagem do PostgreSQL compartilhado |
| `POSTGRES_DB` / `POSTGRES_USER` / `POSTGRES_PASSWORD` | `app` / `app` / `change-me-postgres-password` | Credenciais iniciais do PostgreSQL compartilhado |
| `REDIS_IMAGE` | `redis:7.4.11-alpine` | Imagem do Redis compartilhado |
| `REDIS_URL` | `redis://redis:6379` | URL base do Redis compartilhado |
| `EVOLUTION_IMAGE` | `evoapicloud/evolution-api:v2.3.7` | Imagem da Evolution API |
| `DATABASE_CONNECTION_URI` | `postgresql://app:...@postgres:5432/app?schema=evolution` | Conexão da Evolution ao PostgreSQL compartilhado |
| `CACHE_REDIS_URI` | `redis://redis:6379/6` | Conexão da Evolution ao Redis compartilhado |
| `AUTHENTICATION_API_KEY` | `change-me-evolution-api-key` | API key global da Evolution (trocar em produção) |
| `SERVER_PORT` | `8080` | Porta interna da Evolution API |
| `S3_ENABLED` | `true` | Habilita o armazenamento de mídia em S3 |
| `S3_BUCKET` | `applin-evolution-media-private-dev-genildoburgos` | Bucket dedicado (output `evolution_bucket_name`) |
| `S3_ACCESS_KEY` / `S3_SECRET_KEY` | — | Credenciais IAM com acesso ao bucket da Evolution |
| `S3_ENDPOINT` / `S3_PORT` / `S3_USE_SSL` / `S3_REGION` | `s3.us-east-2.amazonaws.com` / `443` / `true` / `us-east-2` | Endpoint AWS S3 |

> **Segurança:** troque `AUTHENTICATION_API_KEY` e `POSTGRES_PASSWORD` por valores fortes antes de qualquer deploy (atualize também a senha embutida em `DATABASE_CONNECTION_URI`). Não versione os valores reais.

---

### 2. Fluxo de CI/CD (Integração e Entrega Contínuas)

O pipeline da API é definido em `.github/workflows/api-ci.yml` e automatiza lint, build, testes e push da imagem Docker. O `website` é validado e publicado pelo `.github/workflows/front-seo-ci.yml` como imagem Docker.

#### Etapas do Pipeline

| Etapa | Trigger | Ação |
|-------|---------|------|
| **build-and-test** | Push ou PR em `main`/`developer` (paths: `api/**`) | `npm ci` → `npm run lint` → `npm run build` → `npm run test` |
| **push_to_registry** | Push (merge) em `main` ou `developer` (somente) | Build multi-arch (QEMU/Buildx) → Push para Docker Hub |
| **frontend-preview** | PR/push relevante com alterações do frontend | Validação do Vercel → preview deployment |

#### Regras de Tagging

*   **Branch `main` → Tag `latest`:** Qualquer merge na branch principal gera a imagem de **Produção Estável**.
*   **Branch `developer` → Tag `dev`:** Commits na área de homologação geram a tag `dev` para staging.
*   **Todas as branches → Tag `sha-<commit>`:** Toda build também recebe uma tag com o SHA do commit para rastreabilidade.
*   **Feature Branches (Ex: `micro-saas`):** Não disparam push automatizado — devem passar via Pull Request.

#### Dockerfile (Multi-Stage Build)

```dockerfile
## Stage 1: Builder
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

## Stage 2: Production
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

### 3. Arquivos de Configuração

| Arquivo | Ambiente | Descrição |
|---------|----------|-----------|
| `homolog/docker-compose.yml` | Homologação (VPS) | Puxa imagens `dev`/`sha-*` e levanta apenas frontend, API, Gotenberg, Redis e Cloudflare Tunnel com limites de recursos |
| `homolog/.env.example` | Homologação (VPS) | Modelo com tabelas DynamoDB e bucket S3 DEV; não contém credenciais reais |
| `.github/workflows/homolog-deploy.yml` | Homologação | Publica imagens e atualiza `/opt/applin/homolog` a cada push em `develop`/`developer` |
| `docker-compose.yml` | Produção (VPS) | Puxa imagens do Docker Hub da aplicação e imagens versionadas de suporte/infraestrutura |
| `.env.infrastructure` | Produção (VPS) | Pins não sensíveis das imagens gerenciadas pela pipeline; não contém segredos |
| `.github/workflows/infra-deploy.yml` | Infraestrutura | Deploy manual/automático dos serviços de suporte com validação pós-deploy |
| `api/Dockerfile` | Build | Multi-stage build da API NestJS |
| `.github/workflows/api-ci.yml` | CI/CD | Pipeline GitHub Actions |
| Vercel Project | Frontend | Valida PRs/pushes relevantes e gera preview deployments do Next.js |

---

### 4. Comandos Práticos do Dia-a-Dia

#### A. Para Desenvolver Localmente
O Compose Dev duplicado foi removido da raiz. Para desenvolvimento local, execute
API e frontend diretamente com Node.js e mantenha as credenciais em arquivos `.env`
fora do Git:
```bash
cp api/.env.example api/.env
cd api && npm ci && npm run start:dev

cd website && npm ci && npm run dev
```

#### B. Para Atualizar a Infraestrutura na VPS
A pipeline independente (`.github/workflows/infra-deploy.yml`) é disparada por alterações no Compose de produção ou manualmente no GitHub Actions. Ela atualiza Gotenberg, Docker Proxy, Cloudflared, Evolution API e n8n, sem fazer `pull` ou `recreate` automático de PostgreSQL/Redis:
```bash
docker compose --env-file .env --env-file .env.infrastructure config --quiet
docker compose --env-file .env --env-file .env.infrastructure pull gotenberg docker-proxy tunnel evolution-api n8n-main
docker compose --env-file .env --env-file .env.infrastructure up -d --no-deps --wait --wait-timeout 300 gotenberg docker-proxy tunnel evolution-api n8n-main
```
O workflow preserva o `.env` real e os volumes da VPS, valida as dependências stateful e confirma os health checks antes de concluir.

Os deploys de API e frontend em `main` também sincronizam automaticamente `docker-compose.yml`, `.env.infrastructure` e `database/` antes de atualizar o respectivo container. O `.env` da VPS não é versionado nem sobrescrito.

#### C. Para Atualizar a Homologação

O workflow `.github/workflows/homolog-deploy.yml` publica as imagens da branch de
homologação com as tags `dev` e `sha-<commit>`. No servidor, o Compose é executado
em `/opt/applin/homolog`; o deploy usa a tag SHA do próprio commit, enquanto `dev`
fica disponível para execução manual. O `.env` é criado/atualizado a partir do
secret protegido `HOMOLOG_ENV` e o arquivo `.env.example` é sempre exportado junto
com o Compose.

O ambiente usa intencionalmente as tabelas DynamoDB e o bucket S3 `dev` definidos em
`homolog/.env.example`. Não aponte esse arquivo para recursos de produção. O
Cloudflare Tunnel `applin-teste` encaminha `teste.applin.com.br` para `front:3000` e
`api-teste.applin.com.br` para `api:3000`; não há portas de aplicação publicadas na
VPS.

#### D. Para Atualizar API ou Frontend
Os workflows de API e frontend continuam independentes e só respondem às respectivas pastas de código. Eles atualizam apenas o serviço correspondente.

#### E. Para Verificar Saúde dos Containers
```bash
docker compose ps
docker compose logs -f api
```

---

### 5. Variáveis de Ambiente Relevantes à Infraestrutura

| Variável | Valor Padrão | Descrição |
|----------|-------------|-----------|
| `GOTENBERG_URL` | `http://localhost:3333` | URL interna do Gotenberg |
| `GOTENBERG_TIMEOUT_MS` | `20000` | Timeout base para renderização PDF |
| `GOTENBERG_IMAGE` | `gotenberg/gotenberg:8.36.0` | Imagem Docker do Gotenberg |
| `TUNNEL_TOKEN` | — | Token do Cloudflare Tunnel |
| `CLOUDFLARED_IMAGE` | `cloudflare/cloudflared:2026.8.3` | Imagem Docker do Cloudflared |
| `API_TAG` | `latest` | Tag da imagem da API no Docker Hub |
| `DOCKER_PROXY_URL` | `http://docker-proxy:2375` | URL do proxy Docker socket |
| `DOCKER_PROXY_IMAGE` | `tecnativa/docker-socket-proxy:v0.5.0` | Imagem do proxy Docker socket |
| `POSTGRES_IMAGE` | `pgvector/pgvector:0.8.6-pg15-bookworm` | Imagem PostgreSQL; sem upgrade major automático |
| `REDIS_IMAGE` | `redis:7.4.11-alpine` | Imagem Redis; sem upgrade major automático |
| `EVOLUTION_IMAGE` | `evoapicloud/evolution-api:v2.3.7` | Imagem versionada da Evolution API |
| `N8N_IMAGE` | `n8nio/n8n:2.38.1` | Imagem versionada do n8n |

#### Variáveis introduzidas pelo fluxo V2 seguro

As classificações abaixo são de implantação. Um valor com fallback no código não
significa que a infraestrutura correspondente possa deixar de existir.

| Variável | Classe | Ausente ou inválida | Requisito operacional |
|----------|--------|---------------------|-----------------------|
| `PUBLIC_DRAFT_SECRET` | **A — obrigatória para `/canvas` funcionar** | A API lança erro 500 ao criar a identidade ou cifrar/decifrar um public draft. Como o Canvas usa `draft → offer → finalize`, o fluxo atual não consegue gerar currículos. | Secret estável, exclusivo por ambiente e com pelo menos 32 caracteres; gerar a partir de pelo menos 32 bytes aleatórios. |
| `APP_AUTH_SECRET` | **B — obrigatória somente para AppAuth** | `/app/auth/request` e `/app/auth/verify` falham com erro 500 quando precisam calcular HMAC. Canvas, shadow profiles e admin auth continuam independentes. | Secret diferente de `PUBLIC_DRAFT_SECRET`, exclusivo por ambiente e com pelo menos 32 caracteres. |
| `TABLE_APP_ACCOUNTS` | **B — obrigatória somente para AppAuth** | O código usa o fallback `applin-app-accounts`. Se essa tabela não existir ou não estiver autorizada, a verificação do challenge falha ao criar/carregar a conta. | Apontar para a tabela Terraform `app_accounts` do ambiente. |
| `TABLE_APP_AUTH_CHALLENGES` | **B — obrigatória somente para AppAuth** | O código usa o fallback `applin-app-auth-challenges`. Se a tabela não existir ou não estiver autorizada, a solicitação/verificação do challenge falha. | Apontar para `app_auth_challenges`, com TTL habilitado no atributo `ttl`. |
| `TABLE_APP_AUTH_SESSIONS` | **B — obrigatória somente para AppAuth** | O código usa o fallback `applin-app-auth-sessions`. Se a tabela não existir ou não estiver autorizada, emissão, autenticação e revogação de sessão falham. | Apontar para `app_auth_sessions`, com TTL habilitado no atributo `ttl`. |

Não houve variável de ambiente nova da classe **C — opcional** nesse conjunto. Os
inputs Terraform `table_app_accounts`, `table_app_auth_challenges` e
`table_app_auth_sessions` possuem defaults para desenvolvimento; sobrescrevê-los é
opcional, mas as três tabelas são obrigatórias antes de habilitar AppAuth.

> **Bloqueio de deploy:** não fazer merge para uma branch com deploy automático e
> não publicar a API em staging ou produção enquanto `PUBLIC_DRAFT_SECRET` não
> estiver configurado. O healthcheck geral pode continuar respondendo mesmo sem o
> secret, pois a validação acontece sob demanda; isso não significa que o Canvas
> esteja operacional.

#### Geração e armazenamento dos secrets

Gere cada secret separadamente a partir de 32 bytes aleatórios. Por exemplo:

```bash
openssl rand -base64 32
```

O resultado possui 32 bytes de entropia e mais de 32 caracteres. Execute o comando
duas vezes: uma para `PUBLIC_DRAFT_SECRET` e outra para `APP_AUTH_SECRET`. Não use o
mesmo valor, não inclua o resultado em commits, tickets, logs ou documentação e não
adicione secrets reais a `api/.env.example` ou a arquivos `*.tfvars` versionados.

Os valores devem existir em:

- **staging:** no secret store/arquivo de ambiente protegido consumido pelo
  `.env` da instalação de staging;
- **production:** no secret store/arquivo de ambiente protegido consumido pelo
  `.env` da instalação de produção;
- **CI de integração que exercite o Canvas:** como secrets protegidos do provedor de
  CI, injetados no processo da API durante o teste;
- **desenvolvimento local:** somente em `.env` ou no ambiente do processo,
  ambos fora do Git.

O Docker Compose da API carrega `.env` no deploy por imagem e
`.env` no desenvolvimento local. Restrinja esses arquivos ao usuário do
serviço e mantenha o mecanismo atual de backup seguro da configuração da VPS.

`PUBLIC_DRAFT_SECRET` precisa permanecer estável: trocá-lo sem uma estratégia de
rotação versionada impede validar tokens e decifrar drafts já persistidos.
`APP_AUTH_SECRET` também deve permanecer estável; sua troca invalida challenges e
sessões AppAuth existentes. Use valores diferentes entre staging e produção.

#### Checklist antes do deploy

1. Provisionar as três tabelas AppAuth via Terraform caso `/app/auth` seja habilitado.
2. Confirmar que challenges e sessions possuem TTL no atributo `ttl`.
3. Configurar `PUBLIC_DRAFT_SECRET` em staging/production com valor não vazio gerado
   a partir de pelo menos 32 bytes aleatórios.
4. Se AppAuth estiver habilitado, configurar `APP_AUTH_SECRET` e os três nomes de
   tabela explicitamente.
5. Confirmar permissões DynamoDB `GetItem`, `PutItem` e `UpdateItem` para a API.
6. Executar um smoke test do Canvas (`create draft → finalize → recovery`) antes de
   promover a imagem.

---

Sistema de Monitoramento e Métricas

> **Nota de reestruturação (e-mail-only):** o módulo de autenticação do aplicativo (`/app/auth`), as tabelas `app_accounts`, `app_auth_challenges` e `app_auth_sessions`, e o fluxo de histórico/download do app foram removidos da API. As referências históricas abaixo devem ser ignoradas; o único segredo de sessão pública mantido é `PUBLIC_DRAFT_SECRET`.

## Sistema de Monitoramento e Métricas

O `MonitoringService` (`api/src/core/monitoring/monitoring.service.ts`) é o serviço central de observabilidade do Applin. Ele coleta métricas de sistema, requisições HTTP, e-mails, currículos, billing e IA — disponibilizando tudo para o painel admin via snapshot JSON.

---

### 1. Arquitetura de Coleta

O sistema opera em **duas camadas** de persistência:

| Camada | Armazenamento | Escopo | Sobrevive Restart? |
|--------|--------------|--------|:-----------------:|
| Memória (in-process) | Variáveis do NestJS | Sessão do processo | ❌ |
| DynamoDB (persistido) | Tabela `applin-global-metrics` | Histórico acumulativo | ✅ |

#### Quando cada camada é usada
- **Memória:** Métricas de alta frequência (response times, RPM, requests recentes).
- **DynamoDB:** Contadores acumulativos (total de e-mails, gerações, pagamentos, receita, erros de IA).

---

### 2. Categorias de Métricas

#### 2.1 Sistema (Hardware/Runtime)
Coletado via `os` e `process` do Node.js:

| Métrica | Descrição |
|---------|-----------|
| `uptime` | Segundos desde o boot do processo |
| `cpuUsage` | % média de uso dos cores |
| `cpuCores` | Número de cores disponíveis |
| `loadAvg` | Load average (1, 5, 15 min) |
| `memoryTotal/Free/Used` | RAM da máquina |
| `memoryUsedPercent` | % de RAM usada |
| `processMemory` | RSS, heap total/used, external (V8) |
| `platform/arch/nodeVersion` | Ambiente de runtime |
| `hostname` | `HOST_MACHINE_NAME` ou hostname do OS |

#### 2.2 Requisições HTTP
Alimentado pelo `HttpLoggingInterceptor` a cada request:

| Métrica | Descrição |
|---------|-----------|
| `totalRequests` | Contador total de requests |
| `statusCodes` | Mapa de contagem por status (200, 404, 500...) |
| `avgResponseTime` | Média de latência (ms) |
| `p95ResponseTime` | Percentil 95 de latência |
| `p99ResponseTime` | Percentil 99 de latência |
| `topEndpoints` | Top 15 endpoints por volume |
| `requestsPerMinute` | Array dos últimos 60 minutos (RPM) |
| `recentRequests` | Últimas 100 requisições (path, timestamp, duration, status) |

**Limites de memória:**
- Máximo 1000 response times retidos (sliding window).
- Máximo 60 entradas de RPM (1 hora de histórico).
- Máximo 100 requests recentes.

#### 2.3 E-mails
Rastreamento por tipo de e-mail:

| Métrica | Fonte | Persistência |
|---------|-------|:------------:|
| `sent` (por tipo) | `trackEmailSent(type)` | DynamoDB (`emails_sent_{type}`) |
| `failed` (por tipo) | `trackEmailFailed(type)` | DynamoDB (`emails_failed_{type}`) |
| `totalSent` | Soma de todos os tipos | DynamoDB |
| `totalFailed` | Soma de todos os tipos | DynamoDB |

#### 2.4 Currículos
| Métrica | Fonte | Persistência |
|---------|-------|:------------:|
| `totalGenerated` | `trackResumeGenerated(lang, template)` | DynamoDB |
| `totalFailed` | `trackResumeFailed()` | DynamoDB |
| `byLanguage` | Contagem por idioma | DynamoDB (`resumes_lang_{lang}`) |
| `byTemplate` | Contagem por template | DynamoDB (`resumes_template_{tpl}`) |
| `lastGeneratedAt` | Timestamp da última geração | Memória |

#### 2.5 Billing
| Métrica | Fonte | Persistência |
|---------|-------|:------------:|
| `checkoutsCreated` | `trackCheckoutCreated()` | DynamoDB |
| `paymentsApproved` | `trackPaymentApproved(amount)` | DynamoDB |
| `paymentsFailed` | `trackPaymentFailed()` | DynamoDB |
| `totalRevenue` | Soma acumulativa (centavos) | DynamoDB |

#### 2.6 Inteligência Artificial
| Métrica | Fonte | Persistência |
|---------|-------|:------------:|
| `successCount` | `trackAiGeneration(duration)` | DynamoDB |
| `errorsCount` | `trackAiError()` | DynamoDB |
| `avgDurationMs` | `time_sum / success_count` | Calculado |
| `byModel` | Por modelo: success, errors, avgDuration | DynamoDB (`ai_model_{name}_*`) |

#### 2.7 VPS e Containers
Coletado via Docker Socket Proxy (`DOCKER_PROXY_URL`):

| Métrica | Descrição |
|---------|-----------|
| `containers[].name` | Nome do container |
| `containers[].state` | running, exited, etc. |
| `containers[].status` | Status textual (ex: "Up 3 days") |
| `containers[].restarts` | Contagem de restarts |
| `containers[].memoryUsageBytes` | RAM usada (excluindo cache) |
| `containers[].memoryLimitBytes` | Limite configurado |
| `containers[].memoryPercent` | % de RAM usada |
| `containers[].cpuPercent` | % de CPU |
| `disk.totalGb` | Disco total (via `df`) |
| `disk.usedGb` | Disco usado |
| `disk.percent` | % de uso |

**Filtro:** Apenas containers com "applin" no nome são retornados.

---

### 3. Endpoints de Acesso

| Método | Endpoint | Proteção | Retorno |
|--------|----------|----------|---------|

---

### 4. Persistência no DynamoDB

#### Tabela: `applin-global-metrics`
- **PK:** `id = 'global_metrics'` (registro único)
- **Operação:** `UpdateCommand` com `ADD` atômico (increment)
- **Padrão de chaves:**
  - `emails_sent_{type}` / `emails_failed_{type}`
  - `resumes_totalGenerated` / `resumes_totalFailed`
  - `resumes_lang_{lang}` / `resumes_template_{template}`
  - `billing_checkoutsCreated` / `billing_paymentsApproved` / `billing_paymentsFailed` / `billing_totalRevenue`
  - `ai_generation_success_count` / `ai_errors_count` / `ai_generation_time_sum`
  - `ai_model_{safeName}_success` / `ai_model_{safeName}_errors` / `ai_model_{safeName}_time_sum`

#### Leitura
`getPersistedMetrics()` faz `GetCommand` no registro `global_metrics` e retorna todas as chaves como `Record<string, number>`.

---

### 5. Integração com Outros Serviços

| Serviço Chamador | Método do Monitoring | Quando |
|-----------------|---------------------|--------|
| `HttpLoggingInterceptor` | `trackRequest(path, status, durationMs)` | A cada request HTTP |
| `EmailCampaignsService` | `trackEmailSent(type)` / `trackEmailFailed(type)` | Envio/falha de e-mail |
| `ResumesService` | `trackResumeGenerated(lang, tpl)` / `trackResumeFailed()` | Geração de currículo |
| `BillingService` | `trackCheckoutCreated()` / `trackPaymentApproved(amt)` / `trackPaymentFailed()` | Checkout e webhook |
| `AiGatewayService` | `trackAiGeneration(ms)` / `trackAiError()` / `trackAi*ByModel()` | Chamadas ao Gemini |

---

### 6. Métricas do Docker (Detalhes Técnicos)

A comunicação com o Docker usa HTTP via socket proxy:

```typescript
// Produção: via proxy TCP
http.request({ hostname: 'applin-docker-proxy', port: 2375, path: '/containers/json?all=true' })

// Dev (fallback): via unix socket
http.request({ socketPath: '/var/run/docker.sock', path: '/containers/json?all=true' })
```

Para cada container, o serviço faz 2 chamadas adicionais:
1. `/containers/{id}/json` → RestartCount
2. `/containers/{id}/stats?stream=false` → CPU e memória em tempo real

**Timeout:** 2s por chamada (5s para stats). Se falhar, retorna array vazio sem erro.

---

Consulta Operacional (sem painel administrativo)

## Consulta Operacional (sem painel administrativo)

O painel administrativo legado foi removido. Consultas operacionais são realizadas diretamente no DynamoDB ou na VPS, conforme a decisão atual do produto. As descrições históricas abaixo não representam endpoints ativos da API.

**Autenticação:** não existe mais login administrativo na API.

---

### 1. Estrutura de Abas

O painel é organizado em **10 abas** independentes, cada uma com carregamento sob demanda (lazy loading):

| # | Aba | ID Interno | Descrição |
|---|-----|-----------|-----------|
| 1 | Geral | `general` | Health checks, Telegram, configurações do sistema |
| 2 | Transações | `transactions` | Vendas, faturamento, filtros e UTM analytics |
| 3 | E-mails | `emails` | Campanhas de e-mail agendadas/enviadas/canceladas |
| 4 | Funil de Conversão | `funnel` | Métricas do funil (visualização → checkout → pagamento) |
| 5 | Gerações Anônimas | `candidates` | Shadow Profiles (`anon_{email}`) criados pelo sistema |
| 6 | Logs de Eventos | `logs` | Eventos operacionais com filtro por nível (info/warn/error) |
| 7 | IA & Modelos | `ai` | Gateway de IA, status de chaves, cooldowns, diagnósticos |
| 8 | VPS & Containers | `vps` | Status da infraestrutura (ACTIVE/MAINTENANCE) |
| 9 | Requisições | `requests` | Monitoramento de requisições HTTP ao backend |
| 10 | Canais de Alerta | `notifications` | Status e teste do Telegram bot |
| 11 | Leads Capturados | `leads` | Monitoramento da base de leads capturados (Estratégia PLG) |

---

### 2. Aba "Geral" — Saúde do Sistema e Configurações

A aba padrão ao abrir o painel. Consome os seguintes endpoints:

#### Métricas Operacionais (Health Checks)
*   **Endpoint:** `GET /admin/monitoring`
*   **Status do Banco de Dados (DynamoDB):** Verifica se a API tem permissão de leitura/gravação nas tabelas core.
*   **Integração do Telegram:** Status retornado por `GET /admin/notifications/telegram/status`:
    - `enabled` — Se o bot de vendas está habilitado
    - `tokenConfigured` / `chatIdConfigured` — Configuração do bot principal
    - `alertBotEnabled` / `alertBotTokenConfigured` / `alertBotChatIdConfigured` — Bot de alertas de falha
*   **Teste de Telegram:** Botão que dispara `POST /admin/notifications/telegram/test` e retorna `{ sent: boolean, messageId: number | null }`.
*   **Parâmetros de Faturamento:** Lê variáveis de ambiente do servidor, como `BILLING_MICRO_SAAS_PRICE` (valor praticado: R$ 19,00).

#### Links e Configurações Dinâmicas
*   **Suporte via WhatsApp:** Exibe e permite validar o número configurado (`NEXT_PUBLIC_WHATSAPP_SUPPORT_URL`), garantindo que os clientes sejam direcionados para o atendente correto.

---

### 3. Aba "Transações" — Gestão de Vendas e Métricas de Marketing

Consome `GET /admin/transactions?limit=50&cursor={cursor}` com paginação baseada em cursor.

#### Indicadores Agregados (Cards Superiores)
O painel calcula no frontend a partir dos dados carregados:
*   **Total de Vendas Aprovadas:** Soma do campo `amount` de todas as transações com status `APPROVED_CREDITED`.
*   **Transações Pendentes:** Contagem de transações no status `PENDING`.
*   **Desempenho por UTM Source:** Ranking das origens de tráfego que mais convertem. Agrupa apenas transações aprovadas por `utmSource`, exibindo receita total e quantidade de vendas por origem. Origens sem UTM são exibidas como "Direto / Orgânico".

#### Tabela Inteligente de Transações
Uma tabela interativa lista todas as intenções de compra.

*   **Status possíveis:** `APPROVED_CREDITED`, `PENDING`, `PROCESSING`, `CREDIT_FAILED`.
*   **Filtros de Pesquisa:** Busca por e-mail do usuário, `paymentId` ou `mpPaymentId` (ID do Mercado Pago).
*   **Filtro por Status:** Dropdown que filtra por qualquer um dos 4 status acima.
*   **Mapeamento Retrocompatível:** O sistema mantém o histórico financeiro intacto. Pacotes legados gerados antes do pivô para Micro-SaaS são calculados com seus preços originais:
    - `pack_trial` → R$ 9,90
    - `pack_popular` → R$ 19,90
    - `pack_elite` → R$ 29,90
*   **Coluna de Marketing (UTM):** Cada transação exibe os campos `utmSource`, `utmMedium` e `utmCampaign`. Esses valores são capturados no frontend (via `sessionStorage`) e enviados no payload de `POST /billing/public-checkout`.

#### Campos da Transação (Interface `AdminTransaction`)
| Campo | Tipo | Descrição |
|-------|------|-----------|
| `paymentId` | string | ID interno do pagamento (Preference ID do MP) |
| `mpPaymentId` | string | ID real do pagamento confirmado pelo MP |
| `email` | string | E-mail do comprador |
| `status` | string | Status da transação |
| `amount` | number | Valor em reais |
| `resumeId` | string | Currículo associado |
| `isMicroSaas` | boolean | Flag de transação Micro-SaaS vs legado |
| `utmSource` | string | Origem do tráfego |
| `utmMedium` | string | Meio de aquisição |
| `utmCampaign` | string | Campanha específica |
| `createdAt` | number | Timestamp de criação |

---

### 4. Aba "E-mails" — Campanhas Pós-Venda

Consome `GET /admin/email-campaigns/stats` e exibe:
*   **Scheduled:** E-mails agendados para envio futuro.
*   **Sent:** E-mails já disparados com sucesso.
*   **Cancelled:** Campanhas canceladas manualmente.
*   **Cancelled by Payment:** Canceladas porque o pagamento não foi confirmado.
*   **Failed:** E-mails que falharam no envio (bounce, reject, etc.).

---

### 5. Aba "Gerações Anônimas" — Shadow Profiles

Consome `GET /admin/candidates?limit=50&cursor={cursor}` e `GET /admin/candidates/stats`.

Lista todos os perfis anônimos (Shadow Profiles) criados automaticamente pelo sistema no formato `anon_{email_sanitizado}`. Permite visualizar:
*   Nome, e-mail, telefone (E.164) e localização do candidato.
*   Data de criação e última atualização.
*   Busca por nome, e-mail, telefone ou localização.
*   Estatísticas agregadas (total de perfis, crescimento).

---

### 6. Aba "Logs de Eventos" — Eventos Operacionais

Consome `GET /admin/notifications/events/recent` e exibe logs do sistema com:
*   **Filtro por nível:** `info`, `warn`, `error` ou todos.
*   **Busca textual:** Por mensagem, nome do evento ou userId.
*   **Campos exibidos:** `event`, `message`, `level`, `userId`, timestamp.

---

### 7. Aba "Leads Capturados" — Estratégia PLG (Isca Digital)

Consome `GET /leads/admin` e varre a tabela `TABLE_LEADS` no DynamoDB (operação _Scan_).

Lista todos os usuários que consumiram materiais gratuitos no funil do Applin, como o envio da página `/lp/template-gratis`.
*   A tabela de exibição contém: **Email do Lead**, **Data de Captação** e **Origem (Source)**.
*   A lista é ordenada automaticamente de forma cronológica decrescente (do lead mais recente para o mais antigo).
*   Métrica fundamental para o rastreio da eficiência do tráfego topo de funil na aquisição de e-mails para remarketing.

---

### 8. Aba "IA & Modelos" — Gateway de Inteligência Artificial

Consome `GET /admin/monitoring/ai` e permite executar diagnósticos via `POST /admin/monitoring/ai/diagnostics`.

*   **Status do Gateway:** Mostra quais chaves de API (Google Gemini) estão ativas, em cooldown ou expiradas.
*   **Cooldown Timer:** Countdown local em tempo real para cada chave em cooldown.
*   **Diagnóstico sob demanda:** Testa conectividade e latência de cada chave configurada.
*   **Configuração ambiental:** Exibe o modelo ativo e parâmetros de rotação de chaves.

---

### 8. Integração com Alertas do Telegram

Para garantir que o gestor não precise ficar com a página `/admin` aberta o tempo todo, a API backend dispara notificações assíncronas para o Telegram em cenários críticos:

1.  **Conversão Aprovada:** Sempre que a rota `POST /billing/webhook` confirma o status `APPROVED_CREDITED`, o bot do Telegram envia uma mensagem formatada com valor e origem UTM.
2.  **Falha de Entrega (Logs Críticos):** Se a geração do PDF/DOCX falhar (erro no Gotenberg) ou se o Amazon SES rejeitar o e-mail (Bounced/Spam), o bot de alertas emite uma notificação para atuação imediata, minimizando chargebacks ou reclamações.

#### Dois Bots Independentes
O sistema opera com **dois bots** separados no Telegram:
*   **Bot de Vendas:** Notifica sobre transações aprovadas (configurado via `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID`).
*   **Bot de Alertas:** Notifica sobre falhas operacionais (configurado via `TELEGRAM_ALERT_BOT_TOKEN` + `TELEGRAM_ALERT_CHAT_ID`).

---

### 9. Endpoints da API Consumidos pelo Painel

| Método | Endpoint | Aba | Descrição |
|--------|----------|-----|-----------|
| GET | `/admin/monitoring` | Geral | Health check e métricas do sistema |
| GET | `/admin/notifications/telegram/status` | Geral / Notificações | Status dos bots |
| POST | `/admin/notifications/telegram/test` | Geral / Notificações | Envia mensagem de teste |
| GET | `/admin/notifications/events/recent` | Logs | Eventos operacionais recentes |
| GET | `/admin/transactions?limit=50&cursor=X` | Transações | Lista paginada de transações |
| GET | `/admin/candidates?limit=50&cursor=X` | Gerações Anônimas | Lista de shadow profiles |
| GET | `/admin/candidates/stats` | Gerações Anônimas | Estatísticas agregadas |
| GET | `/admin/email-campaigns/stats` | E-mails | Stats de campanhas de e-mail |
| GET | `/admin/monitoring/ai` | IA & Modelos | Status do gateway de IA |
| POST | `/admin/monitoring/ai/diagnostics` | IA & Modelos | Executa diagnóstico das chaves |
| GET | `/leads/admin` | Leads Capturados | Retorna a lista completa de leads capturados ordenados por data |

---
# Frontends e CI/CD

O `website` é o único frontend Next.js mantido, publicado como `genildodocker/applin-front-seo` pela pipeline `.github/workflows/front-seo-ci.yml` e implantado na VPS como `applin-front-seo`.

As pipelines da API e do website executam lint, testes e build antes de publicar. O Compose mantém apenas o website, a API e os componentes de infraestrutura necessários na rede `internal-net`.
