# Arquitetura de Currículos ATS — V5.0 (SSOT Definitivo)

> **Status:** Fonte Única de Verdade (Single Source of Truth) para implementação.
> **Data:** 2026-04-01
> **Escopo:** MVP+ pronto para produção inicial com evolução controlada.

---

## 1) Objetivo do Produto

Construir um SaaS B2C para gerar currículos ATS-friendly com IA, mantendo **controle humano** antes da renderização final e modelo de monetização por **créditos + watermark**.

---

## 2) Princípios Inegociáveis

1. **Human-in-the-loop:** IA gera JSON; usuário revisa/edita; só depois gera PDF.
2. **Anti-alucinação:** IA não inventa experiência, empresa, cargo, skill ou formação.
3. **Assíncrono por design:** processamento pesado fora da API (n8n).
4. **Fonte única do candidato:** `candidate_profiles.master_data`.
5. **Variantes isoladas:** cada vaga/idioma/modo gera `resume_variants`.
6. **S3 privado:** sem acesso público direto; somente via Presigned URL.
7. **Sem Base64 de arquivo entre serviços:** trafegar por URL/chave S3.
8. **Monetização rígida:** remoção de watermark consome crédito.

---

## 3) Arquitetura de Alto Nível

```text
Frontend (Next.js)
   ↓ HTTPS
Backend API (NestJS)
   ↓ Webhooks HTTPS (assíncrono)
n8n (Extract / ATS / Generator)
   ↓
Gemini + Gotenberg
   ↓
S3 privado + PostgreSQL
```

### Responsabilidades
- **Frontend:** upload, edição JSON, UX de progresso, paywall, download via backend.
- **Backend:** autenticação, créditos, persistência, orquestração de webhooks, regras de negócio.
- **n8n:** extração de PDF, chamada Gemini, render HTML/PDF, callbacks.
- **S3:** armazenamento privado de arquivos base e PDFs gerados.

---

## 4) Stack Oficial

### Frontend
- Next.js 14+ (App Router)
- TypeScript strict
- Tailwind CSS
- shadcn/ui + Radix UI
- React Query (server state)
- Zustand (client global state)
- React Hook Form + Zod

### Backend
- NestJS (TypeScript strict)
- Prisma ORM
- PostgreSQL
- class-validator + class-transformer
- Passport + JWT

### Infra
- Docker + Docker Compose
- Cloudflare Tunnel
- VPS separadas: API/Core e n8n/Worker

---

## 5) Modelo de Dados Canônico (DDL de Referência)

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE,
  password_hash TEXT,
  google_id TEXT UNIQUE,
  credits INT DEFAULT 0,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE candidate_profiles (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  name TEXT,
  email TEXT,
  phone TEXT,
  original_pdf_url TEXT, -- S3 key
  master_data JSONB,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE resume_variants (
  id UUID PRIMARY KEY,
  candidate_id UUID REFERENCES candidate_profiles(id),
  target_job_title TEXT,
  target_job_description TEXT,
  mode TEXT,      -- general_improvement | job_optimization
  language TEXT,  -- pt-BR | en-US
  version INT,
  is_active BOOLEAN,
  has_watermark BOOLEAN DEFAULT TRUE,
  pdf_url TEXT,   -- S3 key
  data JSONB,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE transactions (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  gateway_reference TEXT,
  amount NUMERIC(10,2),
  credits_granted INT,
  status TEXT, -- PENDING | PAID | FAILED
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE workflow_executions (
  id UUID PRIMARY KEY,
  resume_variant_id UUID REFERENCES resume_variants(id),
  workflow_id TEXT,
  trigger_source TEXT,
  status TEXT, -- RUNNING | SUCCESS | ERROR
  started_at TIMESTAMP,
  finished_at TIMESTAMP
);
```

---

## 6) Contrato JSON Canônico (IA ↔ Back ↔ Front)

```json
{
  "schema_version": "v2",
  "resume_data": {
    "name": "",
    "title": "",
    "email": "",
    "phone_e164": "",
    "phone_display": "",
    "location": "",
    "linkedin_url": "",
    "github_url": "",
    "website_url": "",
    "summary": "",
    "skills": [
      {
        "id": "uuid",
        "group": "",
        "items": [{ "id": "uuid", "name": "" }]
      }
    ],
    "projects": [
      {
        "id": "uuid",
        "title": "",
        "stack": [""],
        "bullets": [{ "id": "uuid", "text": "" }],
        "links": [{ "label": "", "url": "" }]
      }
    ],
    "experience": [
      {
        "id": "uuid",
        "role": "",
        "company": "",
        "date": {
          "start": "YYYY-MM",
          "end": "",
          "is_current": true,
          "display": ""
        },
        "bullets": [{ "id": "uuid", "text": "" }]
      }
    ],
    "education": [
      {
        "id": "uuid",
        "title": "",
        "subtitle": "",
        "date": {
          "start": "",
          "end": "",
          "display": ""
        }
      }
    ],
    "languages": [
      {
        "id": "uuid",
        "name": "",
        "level": "",
        "note": ""
      }
    ]
  }
}
```

### Regras do contrato
- Nunca usar `null`; usar `""` e `[]`.
- IDs obrigatórios em todos itens de arrays.
- `schema_version` obrigatório.

---

## 7) Fluxos Oficiais

### Fluxo A — Ingestão Base (PDF → master_data)
1. Front envia PDF (máx. 5MB) + metadados.
2. Backend valida tipo/tamanho e sobe para S3:
   - `base-resumes/{candidate_id}.pdf` (overwrite permitido).
3. Backend aciona n8n Extract com `candidateId` + `file_url_s3`.
4. n8n extrai texto e retorna JSON fiel.
5. Backend persiste em `candidate_profiles.master_data`.

### Fluxo B — Otimização ATS (master_data + vaga → variant)
1. Backend aciona n8n ATS com:
   - `candidateId`, `variantId`, `mode`, `language`, `job_description`, `master_data`.
2. n8n chama Gemini com prompt estrito anti-alucinação.
3. n8n retorna JSON validado por schema.
4. Backend cria/atualiza `resume_variants.data` e status.

### Fluxo C — Edição Humana
1. Front renderiza formulário do contrato JSON.
2. Usuário edita.
3. Backend faz `UPDATE` da versão ativa (sem criar nova versão por edição manual).

### Fluxo D — Geração PDF
1. Front solicita geração.
2. Backend aciona n8n Generator com `data` + `has_watermark`.
3. n8n gera HTML ATS-friendly e converte via Gotenberg.
4. PDF vai para S3: `variants/{variant_id}.pdf`.
5. Backend salva `pdf_url`.

### Fluxo E — Download e Paywall
1. Download grátis = PDF com watermark.
2. Remover watermark:
   - valida saldo;
   - debita 1 crédito;
   - marca `has_watermark=false`;
   - regenera PDF limpo.

---

## 8) Versionamento Oficial

- **Edição manual de texto:** `UPDATE` na variante ativa.
- **Nova vaga / idioma / otimização IA:** criar nova variante (nova versão).
- **IA nunca usa variante como base de outra variante**; sempre usar `master_data`.

---

## 9) Segurança

### Webhooks
- Validar header secreto (`x-webhook-secret` ou equivalente).
- Rejeitar sem segredo válido (`401/403`).

### S3
- Bucket privado.
- Front não acessa S3 direto.
- Backend emite presigned URL com expiração curta (ex.: 900s).

### Upload
- Aceitar apenas `application/pdf`.
- Limite 5MB (retornar `413` quando exceder).

---

## 10) Endpoints de Referência (MVP)

### Auth
- `GET /auth/google`
- `GET /auth/me`

### Candidate / Variants
- `POST /candidates/upload-base-resume`
- `POST /variants`
- `GET /variants/:id`
- `PUT /variants/:id/data`
- `POST /variants/:id/generate-pdf`
- `POST /variants/:id/remove-watermark`

### Files (presigned)
- `GET /files/original/:candidateId`
- `GET /files/variant/:variantId`

### Webhooks
- `POST /webhooks/resume-extracted`
- `POST /webhooks/resume-analyzed`
- `POST /webhooks/resume-generated`
- `POST /webhooks/payments`

---

## 11) Regras de UX

- Mensagens de progresso em tempo real (polling ou SSE) durante processamento.
- Botão explícito para abrir currículo base original (via presigned).
- Aplicar watermark por CSS quando `has_watermark=true`.
- Layout e componentes seguindo shadcn/ui + Tailwind tokens (sem hardcode de cores).

---

## 12) Critérios de Pronto (Definition of Done)

1. Upload PDF seguro (tipo/tamanho) + persistência S3 privada.
2. `master_data` preenchido via fluxo Extract.
3. Variant ATS criada e editável pelo contrato JSON v2.
4. Geração de PDF com e sem watermark funcional.
5. Consumo de crédito somente na remoção de watermark.
6. Download apenas por presigned URL.
7. Webhooks protegidos e auditáveis em logs.

---

## 13) Decisões de Compatibilidade

- Este V5 substitui conflitos de V2/V3/V4 quanto a:
  - geração de IDs (Front usa `crypto.randomUUID()` para itens do JSON),
  - sem Base64 para arquivo,
  - edição manual não gera versão nova automaticamente,
  - IA sempre baseada em `master_data`.

**Fim — SSOT oficial para implementação.**
