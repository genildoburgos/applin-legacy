# Tech Stack & Commands

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS 4, Zustand 5, Framer Motion 12, Axios, shadcn/ui (Radix primitives), lucide-react |
| Backend | NestJS 11, TypeScript 5, class-validator, class-transformer, Swagger (@nestjs/swagger) |
| AI | Google Gemini (`gemini-2.5-flash`) via `@google/generative-ai` |
| PDF/DOCX | Gotenberg (Chromium headless) for PDF; `docx` library for DOCX |
| Database | AWS DynamoDB (On-Demand) via AWS SDK v3 (`@aws-sdk/lib-dynamodb`) |
| Storage | AWS S3 — private bucket, presigned URLs only (`@aws-sdk/s3-request-presigner`) |
| Email | Amazon SES v2 (`@aws-sdk/client-sesv2`) |
| Payments | Mercado Pago SDK (Brazil) + Stripe SDK 22 (international) |
| Testing (API) | Jest 30 + `ts-jest`, test files match `*.spec.ts` |
| Testing (Front) | Vitest 3 + Testing Library |
| Infra | Docker, GitHub Actions, Cloudflare Tunnel (no Nginx/SSL on VPS), Vercel (frontend) |

## Common Commands

### Frontend (`apps/front`)
```bash
npm run dev          # dev server (localhost:3001)
npm run build        # production build
npm run lint         # ESLint
npm run test         # vitest run (single pass, no watch)
npm run blog:sync    # sync blog content via scripts/blog-sync.mjs
```

### Backend (`apps/api`)
```bash
npm run build        # nest build
npm run lint         # ESLint
npm run test         # jest (single pass)
npm run test:cov     # jest with coverage
npm run test:e2e     # jest --config ./test/jest-e2e.json
```

### Docker — Local (builds from source)
```bash
cp infra/docker/test/.env.example infra/docker/test/.env
docker compose -f infra/docker/test/docker-compose.yml up -d --build
```
API available at `http://localhost:3000` | Swagger at `http://localhost:3000/api`

### Docker — Production (pulls image from registry)
```bash
docker compose -f infra/docker/docker-compose.yml pull
docker compose -f infra/docker/docker-compose.yml up -d
```

## CI/CD

- `main` branch → Docker Hub tag `latest` (production)
- `developer` branch → Docker Hub tag `dev` (staging)
- Frontend deploys via Vercel on every relevant push/PR — do **not** create `.github/workflows/front-ci.yml`
- API CI config: `.github/workflows/api-ci.yml`

## Key Env Vars

- Prices: `BILLING_MICRO_SAAS_PRICE`, `STRIPE_MICRO_SAAS_PRICE_USD` — never hardcode prices
- CORS: `CORS_ORIGINS` (comma-separated)
- Webhooks: `BILLING_WEBHOOK_SECRET` (MP), `STRIPE_WEBHOOK_SECRET`
- Admin bypass: `ADMIN_FREE_COUPON`
- Debug (browser): `localStorage.setItem('APP_DEBUG', 'true')`
