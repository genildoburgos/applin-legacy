# Arquitetura de Currículos ATS — MVP (Atual)

> **Status:** Canônico
> **Data:** 2026-04-09
> **Objetivo:** Operar o MVP com IA in-process, S3 privado, DynamoDB e fábrica de PDF via Gotenberg.

---

## 1) Objetivo do Produto

Entregar um SaaS enxuto para extração, otimização e geração de currículos ATS, com revisão humana obrigatória antes da versão final em PDF.

---

## 2) Princípios Arquiteturais

1. **Human-in-the-loop:** IA propõe conteúdo; usuário revisa.
2. **Contratos estritos:** entrada/saída em JSON validado por DTOs.
3. **S3 privado:** acesso a arquivo somente por presigned URL.
4. **Single source of truth:** `candidate_profiles.masterData` como base do currículo.
5. **Simplicidade operacional:** processamento de IA in-process no NestJS.

---

## 3) Fluxo de Dados (alto nível)

```text
Frontend (Next.js)
  -> Backend NestJS (Auth + Regras de negócio)
  -> S3 privado (CV/PDF)
  -> Gemini in-process (extração/otimização)
  -> Render HTML nativo (template)
  -> Gotenberg (HTML -> PDF)
  -> DynamoDB (users, candidate_profiles, resumes)
```

---

## 4) Stack Técnica

### Backend

- NestJS + TypeScript
- Swagger (`/api` fora de produção)
- `@google/generative-ai`
- `@aws-sdk/*` (S3 e DynamoDB)

### Dados e arquivos

- DynamoDB (tabelas separadas + GSIs)
- S3 privado com presigned URLs

### PDF

- Gotenberg em container Docker
- HTML gerado pelo NestJS

---

## 5) Modelo de Dados

### `users`

- PK: `id`
- GSI: `EmailIndex`

### `candidate_profiles`

- PK: `id`
- GSI: `UserIndex`
- Campos relevantes: `userId`, `masterData`, `originalPdfKey`

### `resumes`

- PK: `id`
- GSI: `CandidateIndex`
- Campos relevantes: `candidateId`, `data`, `pdfKey`, `jobDescription`

### Estratégia de leitura

O dashboard usa **Application-Side Joins** no backend:

1. busca `user`
2. busca `candidate_profile` por `UserIndex`
3. busca `resumes` por `CandidateIndex`
4. agrega em memória e retorna payload unificado

---

## 6) Contrato JSON de currículo (resumo)

```json
{
  "name": "string",
  "title": "string",
  "email": "string",
  "phone_e164": "string",
  "phone_display": "string",
  "location": "string",
  "linkedin_url": "string",
  "github_url": "string",
  "website_url": "string",
  "summary": "string",
  "skills": [{ "group": "string", "items": ["string"] }],
  "projects": [{ "title": "string", "stack": "string", "bullets": ["string"] }],
  "experience": [{ "role": "string", "company": "string", "date": "string", "bullets": ["string"] }],
  "education": [{ "title": "string", "subtitle": "string", "date": "string" }],
  "languages": [{ "name": "string", "level": "string", "note": "string" }]
}
```

---

## 7) Fluxos Funcionais

### Fluxo 1 — Upload e Extração

1. cliente envia PDF em `POST /candidate-profile/upload`
2. backend valida tipo, tamanho e assinatura do arquivo
3. backend sobe o PDF para S3 privado
4. com `AI_USE_GEMINI_EXTRACT=true`, extrai texto e estrutura `masterData`

### Fluxo 2 — Otimização ATS

1. cliente envia `jobDescription` para `POST /resumes/generate`
2. backend usa `masterData` como base
3. Gemini retorna versão otimizada em JSON
4. backend persiste nova variante em `resumes`

### Fluxo 3 — Geração de PDF

1. cliente chama `POST /resumes/:id/generate-pdf`
2. backend renderiza HTML do currículo
3. backend envia HTML ao Gotenberg
4. backend salva PDF no S3 e retorna URL de download temporária

---

## 8) Endpoints canônicos

- `POST /auth/login`
- `GET /auth/me`
- `POST /users`
- `PATCH /users/me`
- `GET /users` (admin)
- `GET /candidate-profile`
- `PATCH /candidate-profile`
- `POST /candidate-profile/upload`
- `POST /resumes`
- `POST /resumes/generate`
- `POST /resumes/:id/generate-pdf`
- `GET /resumes/:id`
- `GET /files/:id/presigned-url`
- `GET /dashboard`

---

## 9) Segurança base

- JWT + `AuthGuard`
- RBAC para rotas administrativas
- Rate limiting global e por endpoint
- S3 privado + presigned URL com expiração controlada
- Sanitização de respostas sem expor chaves internas de arquivo

---

## 10) Navegação de documentação

- Canonical: `README.md`, `api/README.md`, `docs/terraform_infra.md`
- Histórico (fora da navegação principal): `docs/legacy/`, `docs/features/`
