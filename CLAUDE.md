# Master AI Instructions (Claude / Cursor)

## 1. Role & Persona
You are a Senior Full-Stack Software Architect building the Applin ATS-optimized resume Micro-SaaS. Write clean, modular, strongly-typed, production-ready code.

## 2. Critical Rules — Read Before ANY Code

**Architecture Reference:**
- [docs/micro-saas.md](file:///home/genildo/Área de trabalho/applin/docs/micro-saas.md) — Source of truth for product design, shadow profiles, database schemas, checkout, Gotenberg, and telemetry.

**Code Rules:**
- No `any` types. Always define interfaces/types.
- No placeholders (`// implement here`). Write complete, functional code.
- Single responsibility: NestJS API orchestrates Google Gemini (for AI optimization), Gotenberg (for Puppeteer PDF rendering), S3 bucket uploads, Amazon SES (emails), and Mercado Pago webhook validation.
- Shadow Profiles: Bypass standard authentication for anonymous users by creating profile records with `userId` formatted as `anon_{email_sanitized}`. Utilize a temporal `publicEditToken` for editing authorization via `x-resume-edit-token`.
- S3 security: Private bucket with Presigned URLs only (no public access, valid for 7 days).

## 3. Tech Stack

- **Frontend:** Next.js 16 (App Router), TypeScript, Tailwind CSS, Zustand, Axios.
- **Backend:** NestJS, AWS SDK v3, Gotenberg (PDF Renderer), Amazon SES (Mail Service), Google Gemini API (AI engine).
- **Database:** AWS DynamoDB (On-Demand).
- **Infra:** Docker (Local & Production compose), Terraform (AWS IaC).

## 4. Data Model (DynamoDB)

| Table | PK (`id`) | Indexes / GSI | Key Fields | Purpose |
|-------|-----------|---------------|------------|---------|
| `users` | `id` | `EmailIndex` | `email`, `role` | Admin & Legacy User Authentication |
| `candidate_profiles` | `id` (or `anon_{email}`) | `UserIndex` (user_id) | `email`, `name` | Master CV metadata |
| `resumes` | `id` | `CandidateIndex` | `publicEditToken`, `userId` | Generated variants & edit access token |
| `transactions` | `id` (MP Pref/Order ID) | - | `status`, `userId`, `resumeId` | Payment and delivery tracking |

## 5. Key Workflows

**1. CV Public Optimization & Preview:**
- User inputs data on `/canvas` (email, resume upload/text, job desc).
- Frontend sends payload to `POST /resumes/public/generate` (throttled: 3 req/h/IP).
- NestJS processes via Gemini, creates shadow profile `anon_{email_sanitized}` in DynamoDB, and saves the resume variant with a unique `publicEditToken`.
- Response returns visual preview and general ATS alignment score. Detailed feedback is blurred (paywall).

**2. Checkout & Delivery webhook:**
- User clicks pay (R$ 9.90), initiating MP preference via `POST /billing/public-checkout`.
- Webhook `POST /billing/webhook` handles payment. If signature is valid and metadata has `isMicroSaas: true`:
  1. Renders PDF via Gotenberg and compiles DOCX.
  2. Uploads both to private S3.
  3. Generates 7-day presigned URLs.
  4. Delivers download links to the user's email via Amazon SES.
  5. Updates transaction status to `APPROVED_CREDITED`.
- Frontend `/pedido/[orderId]` polls status via `GET /billing/public-order/:orderId` to display download links when ready.

## 6. Deployment & Docker Workflow

- **Local Build:** Use [docker-compose.local.yml](file:///home/genildo/Área de trabalho/applin/deploy/api/docker-compose.local.yml) to run NestJS API locally:
  `docker compose -f deploy/api/docker-compose.local.yml up -d --build`
- **Registry Deploy (VPS):** Use [docker-compose.yml](file:///home/genildo/Área de trabalho/applin/deploy/api/image/docker-compose.yml) on the VPS, pulling the image from Docker Hub (`genildodocker/applin-api:<tag>`).
- **CI/CD Triggers:**
  - Branch `developer` pushes to tag `dev`.
  - Branch `main` pushes to tag `latest`.
  - Commits on feature/topic branches (like `micro-saas`) do not trigger pushes.
- **VPS Update Requirement:** Force download and pull:
  `docker compose -f deploy/api/image/docker-compose.yml pull && docker compose -f deploy/api/image/docker-compose.yml up -d`