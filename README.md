# Applin — Micro-SaaS Transacional de Otimização de Currículos

Monorepo do Applin: plataforma de otimização de currículos para sistemas ATS (Applicant Tracking Systems) usando IA generativa (Google Gemini), sem cadastro, com pagamento único por uso.

---

## Visão Geral do Produto

- **Conteúdo público:** o usuário acessa o `website` para consultar guias de currículo, carreira e empregabilidade.
- **IA em tempo real:** o Gemini extrai, otimiza e injeta palavras-chave. O usuário vê o preview do currículo e o Score ATS antes de pagar.
- **Paywall transacional:** o desbloqueio (PDF + DOCX + relatório completo) é pago por uso. Gateway: **Mercado Pago** (Pix/Cartão).
- **Entrega automática:** webhook valida o pagamento → gera PDF via Gotenberg → gera DOCX → faz upload no S3 privado → envia links assinados (7 dias) por e-mail via SES.

---

## Arquitetura

```
  Navegador (website: /, /blog/*, /lp/*)
            |
    Next.js (website)
            |
        NestJS API
       /    |    \    \
   Gemini  Gotenberg  S3/DynamoDB  SES/Telegram
   (IA)    (PDF/DOCX) (Storage)    (Notificações)
            |
     Mercado Pago
     (Webhook → entrega automática)
```

### Stack Completo

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, Zustand, Framer Motion (PT-BR) |
| Backend | NestJS, TypeScript, AWS SDK v3 |
| IA | Google Gemini (`gemini-2.5-flash`) |
| Renderização | Gotenberg (Chromium headless — PDF + HTML preview) |
| Documentos | Gerador DOCX interno |
| Banco de dados | AWS DynamoDB (On-Demand) |
| Storage | AWS S3 (bucket privado, presigned URLs) |
| E-mail | Amazon SES |
| Pagamento | Mercado Pago (Pix + Cartão) |
| Alertas | Telegram (2 bots: vendas + erros) |
| Infra | Docker, GitHub Actions CI/CD para API, Vercel Preview/Deploy para frontend, Cloudflare Tunnel |

---

## Estrutura do Monorepo

```
applin/
├── api/                    # Backend NestJS
├── website/                # Frontend Next.js
├── homolog/                    # Compose e env de homologação na VPS
├── docs/                             # Documentação técnica completa
│   ├── arquitetura-e-produto.md      # Fluxos, endpoints, legado do Canvas, segurança, IA
│   ├── infraestrutura-e-operacoes.md # Docker, CI/CD, monitoramento, painel admin
│   ├── marketing-e-distribuicao.md   # LPs, UTMs, analytics, e-mail marketing
│   ├── seo-tecnico.md                # Canonicals, sitemap, robots, JSON-LD, OG image
│   ├── applin-product-brief.md       # Brief completo para agentes e parceiros
│   └── applin_email_templates_context.md # HTML/texto de todos os e-mails
├── .github/workflows/
│   └── api-ci.yml    # CI/CD da API
├── AGENTS.md         # Instruções para agentes de IA (fonte de verdade técnica)
└── CLAUDE.md         # Instruções para Claude (espelho do AGENTS.md)
```

A infraestrutura AWS compartilhada é mantida no repositório separado `gb-core-platform`.

---

## Inicialização Local

### Requisitos

- Node.js 20+
- Docker + Docker Compose
- Credenciais AWS (DynamoDB, S3, SES)
- Chave Google Gemini API
- Token Mercado Pago

### 1. Backend (API)

```bash
# Configure o .env baseando-se no exemplo da API
cp api/.env.example api/.env
cd api
npm ci
npm run start:dev
```

API disponível em `http://localhost:3000` | Swagger em `http://localhost:3000/api`

### 2. Frontend

```bash
cd website
cp website/.env.example website/.env.local   # configure NEXT_PUBLIC_API_URL=http://localhost:3000
npm install
npm run dev
```

Frontend disponível em `http://localhost:3001`

---

## Deploy em Produção (VPS)

```bash
cd /opt/gb-core-platform
docker compose --env-file deploy/env/platform.env --env-file deploy/env/applin-api.env --env-file deploy/env/images.env \
  -f deploy/compose/frontend.yml pull front
docker compose --env-file deploy/env/platform.env --env-file deploy/env/applin-api.env --env-file deploy/env/images.env \
  -f deploy/compose/frontend.yml up -d --no-deps --wait --wait-timeout 120 front
```

Validação e deploy:
- **API:** GitHub Actions em `.github/workflows/api-ci.yml`, publicada no Docker Hub e implantada em `/opt/gb-core-platform`.
- **Backend Docker:** branch `main` → tags `main` e `sha-<commit>`; branch `developer` → tags `developer` e `sha-<commit>`.
- **Website:** `.github/workflows/front-seo-ci.yml` valida/publica a imagem do site e atualiza somente o Compose do frontend em `/opt/gb-core-platform`.

## Deploy de Homologação (VPS)

O workflow `.github/workflows/homolog-deploy.yml` é disparado a cada push em
`develop` ou `developer` (a branch existente atualmente). Ele publica as imagens
dev da API e do frontend no Docker Hub, envia `homolog/` para `/opt/applin/homolog`
e sobe somente `front`, `api`, `gotenberg`, Redis e o túnel Cloudflare de homologação
com limites de CPU/RAM. O acesso externo continua sendo responsabilidade do túnel
configurado para `teste.applin.com.br` e `api-teste.applin.com.br`.

Antes do primeiro push, crie o secret multiline `HOMOLOG_ENV` no GitHub copiando
[`homolog/.env.example`](homolog/.env.example), preenchendo as credenciais e URLs
de DEV. A pipeline preserva esse `.env` na pasta de homologação e nunca altera o
`.env` da produção. Configure também `HOMOLOG_NEXT_PUBLIC_API_URL` como variável ou
secret do repositório, pois essa URL é embutida no build do Next.js.

---

## Endpoints Públicos Principais

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/resumes/public/generate` | Gera currículo otimizado com IA (3 req/h/IP) |
| GET | `/resumes/public/:id` | Recupera sessão |
| PATCH | `/resumes/public/:id` | Edita currículo (requer `x-resume-edit-token`) |
| POST | `/resumes/public/:id/preview-html` | Gera HTML de preview |
| POST | `/billing/public-checkout` | Cria checkout (Mercado Pago) |
| GET | `/billing/orders/:orderId` | Consulta status do pedido e URLs de download |
| POST | `/billing/webhook` | Webhook Mercado Pago |
| POST | `/leads/capture` | Captura lead (isca digital — template grátis) |

---

## SEO Técnico

- Domínio canônico público: `https://applin.com.br`.
- Não usar `https://app.applin.com.br` em metadata pública, canonical, Open Graph, Twitter, JSON-LD, sitemap ou robots.
- A home `/` é a entrada institucional; `/curriculo-com-ia` é um redirect permanente para o artigo canônico `/blog/curriculo-com-ia`.
- Sitemap inclui somente páginas públicas, canônicas e indexáveis; rotas operacionais e LPs de campanha ficam fora.
- Rotas com IDs, tokens, login, pagamento ou confirmação usam `noindex, follow` quando existirem.
- LPs de campanha em `/lp/*` usam `noindex, follow`; `/lp/template-gratis` é exceção orgânica quando mantiver conteúdo único.
- Dados estruturados ficam sem avaliações fictícias, e ofertas usam preço real das constantes de billing.

Detalhes completos: [`docs/seo-tecnico.md`](docs/seo-tecnico.md).

---

## Documentação

Toda a documentação técnica está em [`docs/`](docs/):

| Arquivo | Conteúdo |
|---------|----------|
| [`arquitetura-e-produto.md`](docs/arquitetura-e-produto.md) | Fluxos de produto, endpoints, checkout, segurança, IA e painel admin |
| [`infraestrutura-e-operacoes.md`](docs/infraestrutura-e-operacoes.md) | Docker, CI/CD, monitoramento, métricas VPS |
| [`marketing-e-distribuicao.md`](docs/marketing-e-distribuicao.md) | Landing pages, UTMs, GA4, PostHog, e-mail marketing |
| [`seo-tecnico.md`](docs/seo-tecnico.md) | Domínio canônico, metadata, sitemap, robots, JSON-LD, Open Graph e links internos |
| [`applin-product-brief.md`](docs/applin-product-brief.md) | Brief completo do produto (para agentes externos e parceiros) |
| [`applin_email_templates_context.md`](docs/applin_email_templates_context.md) | HTML e texto de todos os e-mails transacionais e de marketing |
| [`AGENTS.md`](AGENTS.md) | Instruções técnicas para agentes de IA (fonte de verdade) |

---

## Debug no Browser

```javascript
// Ativar logs detalhados de API no console
localStorage.setItem('APP_DEBUG', 'true'); window.location.reload();

// Desativar
localStorage.removeItem('APP_DEBUG'); window.location.reload();
```
