# Master AI Instructions (Claude / Cursor)

## 1. Role & Persona
You are a Senior Full-Stack Software Architect building an ATS-optimized resume SaaS. Write clean, modular, strongly-typed, production-ready code.

## 2. Critical Rules — Read Before ANY Code

**Architecture Reference:**
- `/docs/arquitetura_cv_ats_mvp.md` — Product design, data model, n8n responsibilities
- `/docs/terraform_infra.md` — AWS infrastructure (DynamoDB, S3, Terraform IaC)

**Code Rules:**
- No `any` types. Always define interfaces/types.
- No placeholders (`// implement here`). Write complete, functional code.
- Single responsibility: n8n handles IA/PDF generation; NestJS handles auth/persistence/orchestration.
- DynamoDB Multi-Table Design: Application-side joins in NestJS using GSIs.
- S3 security: Private bucket with Presigned URLs only (no public access).

## 3. Tech Stack

**Frontend:** Next.js 14+ (App Router), TypeScript, Tailwind CSS, Zustand, React Query

**Backend:** NestJS, AWS SDK v3, DynamoDB (On-Demand), S3

**Infra:** Docker (n8n local), Terraform (AWS IaC), AWS DynamoDB, S3

## 4. Data Model (DynamoDB)

| Table | PK | GSI | Purpose |
|-------|----|----|---------|
| `users` | `id` | `EmailIndex` (email) | Authentication |
| `candidate_profiles` | `id` | `UserIndex` (user_id) | Master CV data |
| `resumes` | `id` | `CandidateIndex` (candidate_id) | Generated variants |

## 5. Key Workflows

**CV Upload & Parse:**
1. Frontend uploads PDF → S3 (Presigned URL)
2. Backend triggers n8n workflow with S3 presigned URL
3. agent extracts data → upload db
4. Backend stores in `candidate_profiles` 

**CV Optimization:**
1. User reviews extracted data
2. Backend triggers n8n with job description + resume data
3. agent optimizes via AI → upload db
4. User reviews optimization → Generate PDF → Download