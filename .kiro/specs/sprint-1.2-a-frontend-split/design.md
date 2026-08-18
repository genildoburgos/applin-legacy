# Design Document — Sprint 1.2-A: Separação do Monolito Frontend

## Overview

Esta sprint divide o projeto `apps/front` (Next.js monolito) em dois projetos **completamente independentes**:

| Projeto | Domínio | Infra | Função |
|---|---|---|---|
| `apps/front` | `app.applin.com.br` | Docker + VPS (porta 3002) | Canvas, pagamentos, fluxo operacional |
| `apps/front-seo` | `applin.com.br` | Vercel | Landing page, blog, conteúdo SEO |

A separação é **hard split** — zero compartilhamento de código via import entre os dois projetos. Componentes essenciais duplicados explicitamente no `apps/front-seo`.

**PBT não se aplica a esta feature.** Todos os critérios de aceitação envolvem verificação de configuração, ausência/presença de arquivos, build smoke tests, regressão de rotas/SEO ou comportamento determinístico. Não há lógica pura com espaço de inputs variável que justifique property-based testing.

---

## Architecture

```mermaid
graph TB
    subgraph Monorepo
        subgraph "apps/front (operacional)"
            FA_canvas["/canvas + /canvas/resultado"]
            FA_pedido["/pedido/[orderId]"]
            FA_feedback["/feedback"]
            FA_unsubscribe["/unsubscribe"]
            FA_assistente["/assistente"]
            FA_api["src/app/api/[...path] (proxy)"]
            FA_redirect["/ → redirect 308 → /canvas"]
        end

        subgraph "apps/front-seo (institucional)"
            FS_home["/  (landing page)"]
            FS_curriculo["/curriculo-com-ia"]
            FS_blog["/blog + /blog/[slug]"]
            FS_legal["/ajuda, /privacidade, /termos, /reembolso, /precos, /modelos"]
            FS_seo["sitemap.ts, robots.ts, opengraph-image.tsx"]
        end

        subgraph "infra/docker"
            DC_prod["docker-compose.yml (produção)"]
        end

        subgraph "raiz do repo"
            DC_dev["docker-compose.yml (desenvolvimento)"]
        end

        subgraph ".github/workflows"
            CI_app["app-ci.yml (apps/front)"]
            CI_front["front-ci.yml (apps/front-seo)"]
        end
    end

    subgraph "Produção VPS"
        VPS_api["applin-api :3000"]
        VPS_app["applin-app :3002"]
        CF["Cloudflare Tunnel"]
    end

    subgraph "Vercel"
        V["apps/front-seo deploy"]
    end

    FA_api --> VPS_api
    DC_prod --> VPS_app
    DC_prod --> VPS_api
    CF --> VPS_app
    CI_app --> DC_prod
    CI_front --> V
```

### Decisões de Design

1. **Hard split em vez de shared package**: Um pacote compartilhado (`packages/ui`) introduz complexidade de build e versionamento desnecessária para dois projetos com objetivos muito distintos. Duplicação explícita de ~3 componentes (Logo, globals.css, fontes) é a troca correta.

2. **`output: "standalone"` no Front_App**: Reduz o tamanho da imagem Docker de ~500MB para ~100-150MB ao copiar apenas as dependências necessárias para runtime, alinhado com o padrão da API.

3. **Porta 3002 para o Front_App**: A porta 3000 está ocupada pela API e a porta 3001 reservada. Usar 3002 está alinhado com a configuração já concluída no Cloudflare Dashboard (`app.applin.com.br → applin-app:3002`). A spec não altera o Dashboard; valida apenas nomes e destinos internos do compose.

4. **Cloudflare Tunnel para ambos os domínios**: Um único serviço `cloudflared` roteia múltiplos hostnames. O Cloudflare já está configurado: `app.applin.com.br → applin-app:3002` e `api.applin.com.br → applin-api:3000`.

5. **Deploy do Front_SEO na Vercel**: Vercel oferece ISR, CDN global e integração nativa com Next.js — ideal para conteúdo público. O Front_App fica na VPS para manter latência controlada no fluxo de pagamento.

---

## Components and Interfaces

### apps/front — Estrutura pós-separação

```
apps/front/
├── src/
│   └── app/
│       ├── (pt)/
│       │   ├── canvas/
│       │   │   ├── page.tsx
│       │   │   └── resultado/
│       │   │       └── page.tsx
│       │   ├── pedido/
│       │   │   └── [orderId]/
│       │   │       └── page.tsx
│       │   ├── feedback/
│       │   │   └── page.tsx
│       │   ├── unsubscribe/
│       │   │   └── page.tsx
│       │   ├── assistente/
│       │   │   └── page.tsx
│       │   └── layout.tsx        ← metadataBase mantida mas sem robots public
│       ├── api/
│       │   └── [...path]/
│       │       └── route.ts      ← proxy para API NestJS
│       ├── AppRootLayout.tsx
│       ├── globals.css
│       └── favicon.ico
├── Dockerfile                    ← atualizado: porta 3002, standalone
├── .dockerignore                 ← novo
├── next.config.ts                ← redirect / → /canvas (308), output: standalone
└── package.json                  ← sem dependências de blog/SEO desnecessárias
```

**Rotas removidas de `apps/front`:**
- `src/app/(pt)/page.tsx` (landing page) → movida para `apps/front-seo`
- `src/app/(pt)/curriculo-com-ia/` → movida
- `src/app/(pt)/blog/` → movida
- `src/app/(pt)/ajuda/`, `/privacidade/`, `/termos/`, `/reembolso/`, `/precos/`, `/modelos/` → movidas
- `src/app/sitemap.ts` → movida para `apps/front-seo`
- `src/app/robots.ts` → movida para `apps/front-seo`
- `src/app/opengraph-image.tsx` → movida para `apps/front-seo`
- Componentes em `src/components/landing/`, `src/components/blog/`, `src/components/seo/` → movidos
- `src/content/` (conteúdo de blog) → movido
- `scripts/blog-sync.mjs` → movido

### apps/front-seo — Novo projeto

```
apps/front-seo/
├── src/
│   ├── app/
│   │   ├── (pt)/
│   │   │   ├── page.tsx                    ← landing page (de apps/front)
│   │   │   ├── curriculo-com-ia/
│   │   │   ├── blog/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx
│   │   │   ├── ajuda/
│   │   │   ├── privacidade/
│   │   │   ├── termos/
│   │   │   ├── reembolso/
│   │   │   ├── precos/
│   │   │   ├── modelos/
│   │   │   └── layout.tsx                  ← metadataBase: "https://applin.com.br"
│   │   ├── opengraph-image.tsx
│   │   ├── sitemap.ts
│   │   ├── robots.ts
│   │   ├── AppRootLayout.tsx               ← duplicado de apps/front (sem FloatingCanvasButton)
│   │   ├── globals.css                     ← duplicado de apps/front
│   │   └── favicon.ico                     ← copiado de apps/front
│   ├── components/
│   │   ├── brand/
│   │   │   └── Logo.tsx                    ← duplicado de apps/front
│   │   ├── layout/
│   │   │   ├── RootHeader.tsx              ← duplicado/adaptado
│   │   │   └── Footer.tsx                  ← duplicado/adaptado
│   │   ├── landing/                        ← movido de apps/front
│   │   ├── blog/                           ← movido de apps/front
│   │   ├── seo/                            ← movido de apps/front
│   │   ├── providers/                      ← duplicado (sem referências operacionais)
│   │   └── ui/                             ← duplicado (shadcn/ui base)
│   ├── lib/
│   │   ├── seo/                            ← movido de apps/front
│   │   └── billing.ts                      ← duplicado (constantes de preço)
│   └── content/                            ← movido de apps/front (blog posts)
├── scripts/
│   └── blog-sync.mjs                       ← movido de apps/front
├── next.config.ts                          ← sem standalone, redirects legados de SEO
├── package.json                            ← dependências SEO (sem zustand, sem tesseract)
└── .env.example
```

**Componentes e assets duplicados em `apps/front-seo` (não importados de `apps/front`):**
- `src/app/AppRootLayout.tsx` — versão sem `FloatingCanvasButton`
- `src/app/globals.css` — idêntico
- `src/components/brand/Logo.tsx` — idêntico
- `src/components/providers/ThemeProvider.tsx` — idêntico
- `src/components/providers/PostHogProvider.tsx` — permanece somente no Front_App
- `src/lib/theme.ts` — idêntico
- `src/lib/billing.ts` — somente se algum componente SEO usar as constantes; caso contrário, não duplicar
- Componentes `shadcn/ui` base — recriados via `npx shadcn init`

**Regra de migração de componentes:** não mover diretórios inteiros apenas pelo nome. Cada componente de `landing/`, `blog/`, `seo/` e `curriculos/` deverá ser classificado pelo grafo de imports. Componentes de edição, exportação, autenticação, checkout, geração e demais fluxos operacionais permanecem exclusivamente em `apps/front`. Apenas componentes efetivamente usados pelo Front_SEO serão copiados ou migrados.

**Regra de assets públicos:** `apps/front/public/` será preservado no Front_App e duplicado integralmente em `apps/front-seo/public/` inicialmente. Isso garante que imagens usadas tanto pelo Canvas quanto pela landing/blog existam nos dois builds. A remoção de arquivos duplicados só poderá ocorrer em tarefa posterior, após inventário de referências e validação de build.

---

## Data Models

Esta feature é de infraestrutura — não introduz novos modelos de dados. Os modelos DynamoDB existentes não são afetados.

### Variáveis de Ambiente

**`apps/front` (runtime via Docker/docker-compose):**
```
NEXT_PUBLIC_API_URL=https://api.applin.com.br
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
NEXT_PUBLIC_POSTHOG_KEY=phk_...
NEXT_PUBLIC_POSTHOG_HOST=https://app.posthog.com
```

**`apps/front-seo` (build-time Vercel):**
```
NEXT_PUBLIC_API_URL=https://api.applin.com.br
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

O Front_SEO usa GA4, mas não inicializa PostHog. `NEXT_PUBLIC_POSTHOG_*` é obrigatório apenas no `apps/front`.

**GitHub Secrets necessários (novos):**
```
DOCKER_USERNAME            # Mesmo secret utilizado pelo pipeline da API
DOCKER_PASSWORD            # Mesmo secret utilizado pelo pipeline da API
VERCEL_TOKEN              # Token Vercel para front-seo
VERCEL_ORG_ID             # ID da organização Vercel
VERCEL_PROJECT_ID         # ID do projeto Vercel para front-seo
```

---

## Error Handling

### Build Failures

- Se `npm run build` falhar em `apps/front`, o pipeline `app-ci.yml` bloqueia o push da imagem Docker e o deploy na VPS.
- Se `npm run build` falhar em `apps/front-seo`, o pipeline `front-ci.yml` bloqueia o deploy na Vercel.
- Ambos os pipelines têm `needs:` configurados para garantir a sequência correta.

### Import Cross-Project

- TypeScript path aliases (`@/`) são configurados apenas dentro do projeto — `tsconfig.json` com `paths: { "@/*": ["./src/*"] }`. Qualquer tentativa de importar de `../../front/` resulta em erro de TypeScript no build.
- `.eslintrc` pode adicionar regra `import/no-relative-parent-imports` para reforçar isso em tempo de desenvolvimento.

### Container Health

- O serviço `applin-app` tem healthcheck configurado. Se o container falhar, o Docker reinicia automaticamente (`restart: always`).
- O tunnel `cloudflared` só roteia para o container quando o healthcheck retorna saudável.

---

## Testing Strategy

Esta feature é uma refatoração estrutural de infraestrutura. PBT não se aplica. A estratégia de teste é baseada em smoke tests e verificações estáticas:

### 1. Smoke Tests de Build

Executados automaticamente pelos pipelines CI:

| Teste | Comando | Projeto |
|---|---|---|
| Build sem erros | `npm run build` | `apps/front` |
| Build sem erros | `npm run build` | `apps/front-seo` |
| Lint sem erros | `npm run lint` | `apps/front` |
| Lint sem erros | `npm run lint` | `apps/front-seo` |

### 2. Verificações Estáticas de Isolamento

Executáveis via `grep`/`ripgrep` no CI ou manualmente:

```bash
# Verificar que apps/front-seo não importa código de apps/front
rg -n "(front/src|\.\./.*front)" apps/front-seo/src/  # deve retornar vazio

# Verificar que apps/front não importa código de apps/front-seo
rg -n "(front-seo/src|\.\./.*front-seo)" apps/front/src/  # deve retornar vazio

# Verificar que apps/front não contém rotas SEO
ls apps/front/src/app/(pt)/blog 2>/dev/null && echo "ERRO: blog ainda em apps/front"
ls apps/front/src/app/(pt)/curriculo-com-ia 2>/dev/null && echo "ERRO: curriculo-com-ia ainda em apps/front"

# Verificar que apps/front-seo não contém rotas operacionais
ls apps/front-seo/src/app/(pt)/canvas 2>/dev/null && echo "ERRO: canvas em apps/front-seo"

# Verificar assets públicos presentes nos dois projetos
test -d apps/front/public && test -d apps/front-seo/public
diff -qr apps/front/public apps/front-seo/public  # deve permanecer vazio nesta sprint
```

### 3. Verificações de Configuração SEO

Verificadas manualmente ou por script pós-deploy:

- `curl https://applin.com.br/sitemap.xml` retorna XML com rotas esperadas.
- `curl https://applin.com.br/robots.txt` contém `Sitemap: https://applin.com.br/sitemap.xml`.
- `curl -I https://app.applin.com.br/` retorna `308 Permanent Redirect` para `https://app.applin.com.br/canvas`.
- Google Search Console confirma ausência de erros de cobertura após deploy.
- `curl https://app.applin.com.br/canvas` retorna a aplicação operacional.
- A API aceita as origens CORS documentadas e continua saudável.

### 4. Testes de Smoke de Container

```bash
# Construir imagem do Front_App localmente
docker build -t applin-app:test ./apps/front

# Verificar que o container sobe na porta 3002
docker run -p 3002:3002 -e NEXT_PUBLIC_API_URL=http://localhost:3000 applin-app:test &
sleep 5 && curl http://localhost:3002/canvas  # deve retornar 200 ou 308
```

### 5. Testes de Integração Manual (pós-deploy)

- Canvas abre e renderiza normalmente em `app.applin.com.br`.
- Fluxo completo de pagamento funciona em `app.applin.com.br`.
- Landing page carrega em `applin.com.br`.
- Blog carrega em `applin.com.br/blog`.
- Redirecionamentos legados continuam funcionando em `applin.com.br`.
- Eventos GA4 continuam sendo enviados no site e no app; eventos PostHog continuam apenas no app.
