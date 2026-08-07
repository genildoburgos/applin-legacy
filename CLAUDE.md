# Master AI Instructions — Applin Micro-SaaS

> Este arquivo é espelho do `AGENTS.md` raiz. Em caso de conflito, o `AGENTS.md` prevalece.

## 1. Role & Persona
You are a Senior Full-Stack Software Architect building the Applin ATS-optimized resume Micro-SaaS. Write clean, modular, strongly-typed, production-ready code.

## 2. Critical Rules — Read Before ANY Code

**Architecture Reference (source of truth — read in this order):**
- [`docs/arquitetura-e-produto.md`](docs/arquitetura-e-produto.md) — Product design, shadow profiles, database schemas, canvas flow, checkout, Gotenberg, telemetry and admin panel.
- [`docs/infraestrutura-e-operacoes.md`](docs/infraestrutura-e-operacoes.md) — Docker, CI/CD, monitoring, VPS deploy.
- [`docs/marketing-e-distribuicao.md`](docs/marketing-e-distribuicao.md) — Landing pages, UTM tracking, analytics, email marketing.
- [`docs/applin-product-brief.md`](docs/applin-product-brief.md) — Full product brief for context with external agents and partners.
- [`docs/applin_email_templates_context.md`](docs/applin_email_templates_context.md) — All email templates (HTML + plain text).

**Code Rules:**
- No `any` types. Always define interfaces/types.
- No placeholders (`// implement here`). Write complete, functional code.
- Single responsibility: NestJS API orchestrates Google Gemini (AI optimization), Gotenberg (PDF rendering), S3 uploads, Amazon SES (emails), Mercado Pago webhook validation, and Stripe webhook validation.
- Shadow Profiles: Bypass standard authentication for anonymous users by creating profile records with `userId` formatted as `anon_{email_sanitized}`. Use a temporal `publicEditToken` for editing authorization via `x-resume-edit-token` header.
- S3 security: Private bucket with Presigned URLs only (no public access, valid for 7 days).
- Prices are never hardcoded — always read from env vars (`BILLING_MICRO_SAAS_PRICE`, `STRIPE_MICRO_SAAS_PRICE_USD`) or the `MICRO_SAAS_PRICE_LABEL` constant in `@/lib/billing` (frontend).

## 3. Tech Stack

- **Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, Zustand, Axios, i18next (PT/EN/ES).
- **Backend:** NestJS, TypeScript, AWS SDK v3, Gotenberg (PDF Renderer), Amazon SES (Mail), Google Gemini API (AI engine — `gemini-2.5-flash`), Mercado Pago SDK, Stripe SDK.
- **Database:** AWS DynamoDB (On-Demand).
- **Infra:** Docker (Local & Production compose), GitHub Actions CI/CD, Cloudflare Tunnel (no Nginx/SSL on VPS).

## 4. Data Model (DynamoDB)

| Table | PK | Indexes / GSI | Key Fields | Purpose |
|-------|----|---------------|------------|---------|
| `users` | `id` | `EmailIndex` | `email`, `role` | Admin authentication |
| `candidate_profiles` | `id` (or `anon_{email}`) | `UserIndex` (user_id) | `email`, `name` | Shadow profile / master CV metadata |
| `resumes` | `id` | `CandidateIndex` | `publicEditToken`, `userId`, `templateId` | Generated variants & edit token |
| `transactions` | `paymentId` (ord_xxx) | — | `status`, `userId`, `resumeId`, `isMicroSaas`, `provider` | Payment tracking (MP + Stripe) |
| `applin-global-metrics` | `id = 'global_metrics'` | — | counters | Persistent telemetry |
| `TABLE_LEADS` | `id` | — | `email`, `source`, `createdAt` | PLG lead capture |
| `TABLE_EMAIL_CAMPAIGNS` | `id` | — | `email`, `resumeId`, `status`, `type` | Email funnel scheduling |
| `TABLE_RESUME_ANALYSES` | `id` | — | `resumeId`, `alignmentScore`, `improvements` | ATS analysis results |

## 5. Key Workflows

**1. CV Public Optimization & Preview:**
- User inputs data on `/canvas` (email, resume upload PDF/DOCX or raw text, job description, language, template).
- Frontend sends `FormData` to `POST /resumes/public/generate` (throttled: 3 req/h/IP).
- NestJS: extracts CV via `ExtractionAgentService` (Gemini), optimizes + scores via `OptimizationAgentService` (Gemini), creates shadow profile `anon_{email_sanitized}` in DynamoDB, saves resume with `publicEditToken`, schedules paywall recovery email funnel.
- Response: `{ resumeId, previewData, analysis: { alignmentScore, improvements }, publicEditToken }`. Detailed ATS feedback is blurred (paywall).
- Canvas persists state in `localStorage` (24h TTL) for resilience across page refreshes and MP/Stripe redirects.

**2. Checkout & Delivery:**
- User clicks pay. Frontend detects billing region via `useBillingRegion` hook (timezone/language).
  - **Brazil (BR):** `POST /billing/public-checkout` → Mercado Pago. Webhook at `POST /billing/webhook`.
  - **International (US):** `POST /billing/public-checkout` (with `billingRegion: 'US'`) → Stripe. Webhook at `POST /billing/stripe-webhook`.
- On approved payment (both providers):
  1. Renders PDF via Gotenberg (`PdfRendererService`).
  2. Generates DOCX (`DocxGeneratorService`).
  3. Uploads both to private S3.
  4. Generates 7-day presigned URLs.
  5. Delivers download links + ATS report to user email via Amazon SES.
  6. Updates transaction to `APPROVED_CREDITED`.
  7. Cancels paywall recovery email funnel.
  8. Schedules paid-customer email funnel (5 emails).
  9. Sends Telegram notification (sales bot).
- Admin coupon bypass: `ADMIN_FREE_COUPON` env var skips payment and triggers delivery directly.
- Frontend `/pedido/[orderId]` polls `GET /billing/public-order/:orderId` to display download links.

**3. PLG Lead Capture:**
- `/lp/template-gratis`: user submits email → `POST /leads/capture` → saves to `TABLE_LEADS`, sends DOCX template via SES presigned URL, redirects to upsell page.
- Throttled: 3 req/h/IP. Idempotent: same email blocked for 24h.

## 6. Deployment & Docker Workflow

- **Local Build:** `docker compose -f deploy/api/docker-compose.yml up -d --build`
- **Registry Deploy (VPS):** `docker compose -f deploy/api/image/docker-compose.yml pull && docker compose -f deploy/api/image/docker-compose.yml up -d`
- **CI/CD Triggers:**
  - Branch `main` → Docker Hub tag `latest` (production).
  - Branch `developer` → Docker Hub tag `dev` (staging).
  - Feature branches → no automatic push (must PR).
- **4 services per environment:** `applin-api` (NestJS), `applin-gotenberg` (Chromium PDF), `applin-docker-proxy` (metrics), `applin-cloudflared` (tunnel, no Nginx needed).

## 7. Security Checklist

- Admin routes protected by `AdminAuthGuard` (JWT Bearer, 8h expiry).
- Public routes authorized via `x-resume-edit-token` header matching stored hash.
- MP webhook: HMAC-SHA256 signature validation (`BILLING_WEBHOOK_SECRET`). Skip only in dev via `BILLING_WEBHOOK_SKIP_SIGNATURE=true`.
- Stripe webhook: signature via `STRIPE_WEBHOOK_SECRET`. Skip only via `SKIP_STRIPE_WEBHOOK_SECRET=1`.
- S3: private bucket, presigned URLs only, max 7 days.
- Rate limiting: `@nestjs/throttler` global (120 req/min) + per-endpoint overrides (generate: 3/h, leads: 3/h).
- CORS: `CORS_ORIGINS` env var (comma-separated).
- Docker: non-root user (`nestjs:nodejs` UID 1001), socket proxy readonly, no public ports (Cloudflare tunnel only).

## 8. Code Quality — Avoid Generic AI Patterns

This project is built with AI assistance. The output must look like it was written by a senior developer, not generated by a language model. Apply these rules to every file:

**Structure & Architecture:**
- Do NOT create components "just in case". Every file must be imported and used. Delete dead code immediately.
- Do NOT over-fragment: a component that only renders 3 lines of JSX doesn't need its own file. Inline it.
- Do NOT create orchestrator/coordinator layers unless there are 3+ variants that genuinely differ in logic.
- Prefer flat, readable code over abstracting everything into configs and maps.

**UI & Frontend:**
- No decorative badges, pills, or uppercase labels unless they communicate real information (e.g. "Novo", price, status).
- No "trust signals" that telegraph insecurity: "Conteúdo revisado ✓", "Verificado por especialistas", "AI Resume Optimizer ✨".
- No inline SVG icons when the project already uses `lucide-react`. Import from the library.
- No gradient backgrounds or animated borders on content-focused components (blog, docs). Reserve visual flair for CTAs on landing pages.
- Social links belong in the footer or a share bar — never duplicated in article headers.
- Featured/hero articles are communicated by position and size, not by a label that says "DESTAQUE" or "FEATURED".

**Copy & Content:**
- No filler headings like "Principais conclusões", "Resposta rápida" if the content structure already makes it obvious.
- Subtitles/excerpts should read as natural sentences, not as SEO-keyword-stuffed fragments.
- CTA text should be direct: "Analisar currículo" — not "Experimentar a ferramenta gratuita de análise com IA agora".

**Backend:**
- No wrapper services that just call another service without adding logic. Inject directly.
- No `// TODO: implement` or placeholder methods. Write complete code or don't write it.
- No duplicate validation: if NestJS pipes validate the DTO, don't re-validate manually in the service.

**Smell test:** Before committing, ask: "Would a senior dev at Stripe/Linear/Vercel write it this way?" If no, simplify.

## 9. Development Commands

```bash
# Frontend
cd apps/front
npm run dev        # dev server
npm run build      # production build
npm run lint       # lint
npm run test       # vitest

# Backend (local via Docker)
docker compose -f deploy/api/docker-compose.yml up -d --build

# Backend tests (inside container or with local node_modules)
cd apps/api
npm run test
npm run lint
npm run build
```
