# Applin — Micro-SaaS Transacional de Otimização de Currículos

Monorepo do Applin: plataforma de otimização de currículos para sistemas ATS (Applicant Tracking Systems) usando IA generativa (Google Gemini), sem cadastro, com pagamento único por uso.

---

## Visão Geral do Produto

- **Zero fricção:** o usuário acessa `/canvas`, informa o e-mail, envia o currículo (PDF/DOCX ou texto) e a descrição da vaga. Sem conta, sem senha.
- **IA em tempo real:** o Gemini extrai, otimiza e injeta palavras-chave. O usuário vê o preview do currículo e o Score ATS antes de pagar.
- **Paywall transacional:** o desbloqueio (PDF + DOCX + relatório completo) é pago por uso. Gateway automático: **Mercado Pago** para o Brasil (Pix/Cartão) e **Stripe** para o mercado internacional (Cartão).
- **Entrega automática:** webhook valida o pagamento → gera PDF via Gotenberg → gera DOCX → faz upload no S3 privado → envia links assinados (7 dias) por e-mail via SES.
- **Régua de e-mails:** quem gera e não paga entra em uma régua de 5 e-mails de recuperação. Quem paga entra em uma régua pós-venda de 5 e-mails.

---

## Arquitetura

```
  Navegador (/canvas, /lp/*, /pedido/[orderId])
            |
    Next.js (App Router)
            |
        NestJS API
       /    |    \    \
   Gemini  Gotenberg  S3/DynamoDB  SES/Telegram
   (IA)    (PDF/DOCX) (Storage)    (Notificações)
            |
    Mercado Pago / Stripe
    (Webhook → entrega automática)
```

### Stack Completo

| Camada | Tecnologia |
|--------|-----------|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, Zustand, Framer Motion, i18next (PT/EN/ES) |
| Backend | NestJS, TypeScript, AWS SDK v3 |
| IA | Google Gemini (`gemini-2.5-flash`) |
| Renderização | Gotenberg (Chromium headless — PDF + HTML preview) |
| Documentos | Gerador DOCX interno |
| Banco de dados | AWS DynamoDB (On-Demand) |
| Storage | AWS S3 (bucket privado, presigned URLs) |
| E-mail | Amazon SES |
| Pagamento BR | Mercado Pago (Pix + Cartão) |
| Pagamento INT | Stripe (Cartão) |
| Alertas | Telegram (2 bots: vendas + erros) |
| Infra | Docker, GitHub Actions CI/CD para API, Vercel Preview/Deploy para frontend, Cloudflare Tunnel |

---

## Estrutura do Monorepo

```
applin/
├── apps/
│   ├── api/          # Backend NestJS
│   └── front/        # Frontend Next.js
├── deploy/
│   └── api/
│       ├── docker-compose.yml        # Build local
│       └── image/docker-compose.yml  # Deploy VPS (imagem Docker Hub)
├── docs/                             # Documentação técnica completa
│   ├── arquitetura-e-produto.md      # Fluxos, endpoints, canvas, segurança, IA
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

---

## Inicialização Local

### Requisitos

- Node.js 20+
- Docker + Docker Compose
- Credenciais AWS (DynamoDB, S3, SES)
- Chave Google Gemini API
- Token Mercado Pago (e/ou Stripe para internacional)

### 1. Backend (API + Gotenberg + Cloudflare Tunnel)

```bash
# Configure o .env baseando-se no .env.example
cp apps/api/.env.example apps/api/.env

# Sobe a API compilando o código local (+ Gotenberg + Docker proxy + Cloudflared)
docker compose -f deploy/api/docker-compose.yml up -d --build
```

API disponível em `http://localhost:3000` | Swagger em `http://localhost:3000/api`

### 2. Frontend

```bash
cd apps/front
cp .env.example .env   # configure NEXT_PUBLIC_API_URL=http://localhost:3000
npm install
npm run dev
```

Frontend disponível em `http://localhost:3001`

---

## Deploy em Produção (VPS)

```bash
# Força download da imagem mais recente e recria os containers
docker compose -f deploy/api/image/docker-compose.yml pull
docker compose -f deploy/api/image/docker-compose.yml up -d
```

Validação e deploy:
- **API:** GitHub Actions em `.github/workflows/api-ci.yml`.
- **Backend Docker:** branch `main` → tag `latest` (produção); branch `developer` → tag `dev` (staging).
- **Frontend:** Vercel valida cada PR/push relevante e gera preview deployment. Não criar `.github/workflows/front-ci.yml`.

---

## Endpoints Públicos Principais

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/resumes/public/generate` | Gera currículo otimizado com IA (3 req/h/IP) |
| GET | `/resumes/public/:id` | Recupera sessão por token (link de e-mail) |
| PATCH | `/resumes/public/:id` | Edita currículo (requer `x-resume-edit-token`) |
| POST | `/resumes/public/:id/preview-html` | Gera HTML de preview |
| POST | `/billing/public-checkout` | Cria checkout (MP ou Stripe, por `billingRegion`) |
| GET | `/billing/public-order/:orderId` | Consulta status do pedido e URLs de download |
| POST | `/billing/webhook` | Webhook Mercado Pago |
| POST | `/billing/stripe-webhook` | Webhook Stripe |
| POST | `/leads/capture` | Captura lead (isca digital — template grátis) |

---

## SEO Técnico

- Domínio canônico público: `https://applin.com.br`.
- Não usar `https://app.applin.com.br` em metadata pública, canonical, Open Graph, Twitter, JSON-LD, sitemap ou robots.
- Home `/` e `/curriculo-com-ia` são páginas distintas, sem redirect entre elas, com titles/descriptions/canonicals próprios.
- Sitemap inclui somente páginas públicas, canônicas e indexáveis; rotas operacionais e LPs de campanha ficam fora.
- Rotas operacionais (`/canvas`, `/pedido/*`, `/admin/*` e fluxos com ID/token/login/pagamento/obrigado) usam `noindex, follow`.
- LPs de campanha em `/lp/*` usam `noindex, follow`; `/lp/template-gratis` é exceção orgânica quando mantiver conteúdo único.
- Dados estruturados ficam sem avaliações fictícias, e ofertas usam preço real das constantes de billing.

Detalhes completos: [`docs/seo-tecnico.md`](docs/seo-tecnico.md).

---

## Documentação

Toda a documentação técnica está em [`docs/`](docs/):

| Arquivo | Conteúdo |
|---------|----------|
| [`arquitetura-e-produto.md`](docs/arquitetura-e-produto.md) | Canvas flow, endpoints, shadow profiles, checkout, segurança, IA, painel admin |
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
