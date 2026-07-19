---
inclusion: auto
---

# Applin — Contexto do Projeto (Steering File)

## O que é o Applin
Plataforma Micro-SaaS transacional de otimização de currículos para ATS (Applicant Tracking Systems) usando Google Gemini. Modelo **pay-per-use** (sem assinatura). Zero cadastro — o usuário gera e paga só se quiser baixar.

## Documentação Técnica (leia antes de qualquer código)
- [`docs/arquitetura-e-produto.md`](../../docs/arquitetura-e-produto.md) — Fluxos, endpoints, shadow profiles, checkout, IA, painel admin
- [`docs/infraestrutura-e-operacoes.md`](../../docs/infraestrutura-e-operacoes.md) — Docker, CI/CD, monitoramento
- [`docs/marketing-e-distribuicao.md`](../../docs/marketing-e-distribuicao.md) — LPs, UTMs, analytics, e-mail
- [`AGENTS.md`](../../AGENTS.md) — Instruções técnicas completas para agentes (fonte de verdade)

## Stack Resumido
- **Frontend:** Next.js App Router, TypeScript, Tailwind CSS, Zustand, i18next (PT/EN/ES)
- **Backend:** NestJS, TypeScript, AWS SDK v3
- **IA:** Google Gemini `gemini-2.5-flash` (extração + otimização ATS + score)
- **PDF:** Gotenberg (Chromium headless)
- **DB:** AWS DynamoDB | **Storage:** AWS S3 | **Email:** Amazon SES
- **Pagamento BR:** Mercado Pago (Pix + Cartão) | **Pagamento INT:** Stripe (Cartão)
- **Alertas:** Telegram (2 bots)
- **Infra:** Docker + GitHub Actions CI/CD + Cloudflare Tunnel

## Regras Críticas
1. **Sem `any`** — defina sempre interfaces/tipos.
2. **Preços nunca hardcoded** — use `BILLING_MICRO_SAAS_PRICE` (backend) ou `MICRO_SAAS_PRICE_LABEL` de `@/lib/billing` (frontend).
3. **Gateway automático** — `useBillingRegion` detecta BR vs US. Envie `billingRegion` no payload de checkout.
4. **`useSearchParams` / `useUtmParams`** — sempre em `<Suspense>`.
5. **`landingPages.ts` é imutável** — não altere durante implementações de feature.
6. **Tailwind dinâmico** — nunca interpole (`md:grid-cols-${n}`). Use mapas de strings literais.
7. **Shadow Profiles** — usuários anônimos ficam em `anon_{email_sanitizado}`. Autorizados via header `x-resume-edit-token`.
8. **S3** — bucket privado. Downloads apenas via presigned URLs (máx 7 dias).

## Endpoints Públicos Chave
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/resumes/public/generate` | Gera CV com IA (3 req/h/IP) |
| PATCH | `/resumes/public/:id` | Edita CV (requer `x-resume-edit-token`) |
| POST | `/resumes/public/:id/preview-html` | Gera preview HTML |
| POST | `/billing/public-checkout` | Checkout MP ou Stripe (via `billingRegion`) |
| GET | `/billing/public-order/:orderId` | Status pedido + download URLs |
| POST | `/billing/webhook` | Webhook Mercado Pago |
| POST | `/billing/stripe-webhook` | Webhook Stripe |
| POST | `/leads/capture` | Captura lead PLG |

## Estrutura de Pastas
```
applin/
├── apps/api/src/
│   ├── core/           # Módulos de domínio (resumes, billing, auth, email-campaigns, leads, feedback, monitoring, admin-notifications, app-config, marketing-images, health)
│   ├── infrastructure/ # Serviços externos (ai, aws, database, mail, renderer, telegram)
│   └── common/         # Interceptors, filters, middleware, DTOs compartilhados
└── apps/front/src/
    ├── app/            # Rotas Next.js (canvas, lp/*, curriculo-*, pedido, admin, feedback, leads)
    ├── components/     # canvas, landing, layout, admin, ui (Shadcn)
    ├── config/         # landingPages.ts (registry de LPs — imutável)
    ├── hooks/          # useUtmParams, useBillingRegion, ...
    ├── i18n/           # Traduções PT/EN/ES
    ├── lib/            # analytics, billing (MICRO_SAAS_PRICE_LABEL), utils
    └── services/       # Chamadas à API
```
