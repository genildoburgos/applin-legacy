# Project Structure

## Monorepo Layout

```
applin/
├── apps/
│   ├── api/                        # NestJS backend
│   ├── front/                      # Next.js frontend
│   └── docker-compose.yml          # Local dev (builds from source)
├── infra/
│   └── docker/
│       └── docker-compose.yml      # Production (pulls Docker Hub image)
├── docs/                           # Technical documentation (source of truth)
├── .agents/                        # AI agent instructions (AGENTS.md is authoritative)
├── .github/workflows/              # CI/CD pipelines
└── .kiro/                          # Kiro specs and steering
```

## Backend — `apps/api/src`

```
src/
├── core/                   # Domain modules (business logic)
│   ├── resumes/            # CV generation, extraction, ATS analysis, candidate profiles
│   ├── kits/               # Candidacy Kit engine, state machine, agents, delivery, DLQ
│   ├── billing/            # Checkout, webhooks (MP + Stripe), acquisition, entitlements
│   ├── email-campaigns/    # Paywall recovery & post-sale email funnels
│   ├── app-auth/           # OTP/email-based app authentication
│   ├── auth/               # Admin JWT authentication
│   ├── leads/              # PLG lead capture
│   ├── feedback/           # Post-sale feedback
│   ├── monitoring/         # System/HTTP/AI metrics
│   ├── app-config/         # Dynamic config endpoint for frontend
│   └── health/             # Health check
├── infrastructure/         # External service adapters
│   ├── ai/                 # Gemini gateway, extraction agent, optimization agent
│   ├── aws/s3/             # S3 upload + presigned URLs
│   ├── database/           # DynamoDB client module
│   ├── mail/               # SES email sending + all template rendering
│   └── renderer/           # Gotenberg (PDF) + DOCX generation services
├── common/                 # Cross-cutting concerns
│   ├── dto/                # Shared DTOs (error response)
│   ├── filters/            # Global exception filter
│   ├── guards/             # Throttler guard
│   ├── interceptors/       # HTTP logging
│   ├── middleware/         # Request ID injection
│   ├── operational-events/ # Internal event bus types + service
│   ├── request-context/    # AsyncLocalStorage request context
│   └── shared/             # Pure utilities (attribution, resume normalization, templates)
├── types/                  # Global TypeScript augmentations
├── app.module.ts
└── main.ts
```

**Conventions:**
- Each module has its own `*.module.ts`, `*.service.ts`, `*.controller.ts`; DTOs in `dto/`, entities in `entities/`
- Tests live alongside source as `*.spec.ts`
- No `any` types; no placeholder implementations; no wrapper services that add no logic
- Shadow profiles: anonymous users get `userId = anon_{email_sanitized}` in DynamoDB

## Frontend — `apps/front/src`

```
src/
├── app/                    # Next.js App Router
│   ├── (pt)/               # All PT-BR routes (single locale group)
│   │   ├── canvas/         # Main operational flow (noindex)
│   │   ├── pedido/[id]/    # Order status polling (noindex)
│   │   ├── curriculo-com-ia/   # Organic SEO landing page
│   │   ├── blog/           # Blog hub + articles
│   │   ├── modelos/        # Template showcase
│   │   ├── precos/         # Pricing page
│   │   ├── assistente/     # AI assistant
│   │   └── ajuda|privacidade|termos|reembolso|unsubscribe|feedback/
│   └── api/[...path]/      # Next.js API proxy to NestJS
├── features/               # Self-contained feature modules (state + logic)
│   ├── canvas/             # Canvas wizard: domain, generation, interaction, result, session, shell, wizard
│   └── assistant/          # AI assistant: reducer, intents, storage, hooks, types
├── components/             # UI components grouped by domain
│   ├── canvas/             # Canvas-specific UI (flow, steps, preview, upload)
│   ├── curriculos/         # Resume editor, preview, export, paywall guard
│   ├── assistant/          # Assistant conversation UI
│   ├── billing/            # Checkout sheet
│   ├── layout/             # Header, footer
│   ├── seo/                # SEO-specific components (structured data, internal links)
│   ├── shared/             # Generic shared UI (toasts, spinners, banners)
│   ├── brand/              # Logo
│   ├── ui/                 # Base primitives (shadcn/Radix wrappers)
│   └── providers/          # React context providers (analytics, theme, i18n)
├── hooks/                  # Custom React hooks
├── services/               # API client functions (axios calls to NestJS)
├── store/                  # Zustand stores
├── lib/                    # Pure utilities and constants
│   ├── billing.ts          # Price constants — always use MICRO_SAAS_PRICE_LABEL here
│   ├── analytics.ts        # GA4 + PostHog event helpers
│   ├── seo/                # SEO route helpers
│   └── server/             # BFF utilities (server-only)
├── config/                 # Static configs (landing pages, canvas personas)
├── content/blog/           # MDX/markdown blog posts (one folder per article)
├── i18n/locales/pt.json    # Single locale file (PT-BR only)
└── types/                  # Shared TypeScript types
```

**Conventions:**
- All routes live under `(pt)/` — no other locale groups
- Operational routes (`/canvas`, `/pedido/*`) use `noindex, follow`
- SEO canonical domain is always `https://applin.com.br` — set in `app/layout.tsx` as `metadataBase`
- Prices always come from `@/lib/billing` constants, never hardcoded
- Icons come from `lucide-react`, not inline SVG
- No decorative UI elements (badges, trust signals, gradient borders) on content pages
- Blog articles live in `src/content/blog/{slug}/` — synced via `npm run blog:sync`

## Documentation (`docs/`)

| File | Content |
|------|---------|
| `arquitetura-e-produto.md` | Canvas flow, endpoints, shadow profiles, checkout, Gotenberg, admin |
| `infraestrutura-e-operacoes.md` | Docker, CI/CD, monitoring, VPS |
| `marketing-e-distribuicao.md` | Landing pages, UTMs, GA4, PostHog, email marketing |
| `seo-tecnico.md` | Canonical, metadata, sitemap, robots, JSON-LD, OG |
| `applin-product-brief.md` | Full product brief |
| `applin_email_templates_context.md` | All transactional and marketing email templates |

**Source of truth for architecture decisions:** `.agents/AGENTS.md`
