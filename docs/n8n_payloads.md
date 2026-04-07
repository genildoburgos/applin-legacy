## Base URL S3

`https://applin-bucket.s3.us-east-2.amazonaws.com`

---

## 🔹 Workflow 1 — Extração e Análise de PDF

### Input (Backend → n8n)

```json
{
  "candidate_id": "string",
  "execution_id": "string",
  "file_url": "string (S3 URL)"
}
```

### Output (n8n → Backend)

```json
{
  "workflow_id": "extract-cv",
  "n8n_execution_id": "string",
  "status": "processing|finished|error",
  "candidate_id": "string",
  "resume_data": { ...schema },
  "errorMessage": "string (opcional)"
}
```

---

## 🔹 Workflow 2 — Otimização de Currículo (JSON → JSON)

### Input (Backend → n8n)

```json
{
  "candidate_id": "string",
  "execution_id": "string",
  "job_description": "string",
  "resume_data": { ...schema }
}
```

### Output (n8n → Backend)

```json
{
  "workflow_id": "optimize-ats",
  "n8n_execution_id": "string",
  "status": "processing|finished|error",
  "candidate_id": "string",
  "resume_data": { ...schema },
  "resume_id": "string (opcional)",
  "errorMessage": "string (opcional)"
}
```

---

## 🔹 Workflow 3 — Geração de PDF

### Input (Backend → n8n)

```json
{
  "candidate_id": "string",
  "execution_id": "string",
  "resume_data": { ...schema }
}
```

### Output (n8n → Backend)

```json
{
  "workflow_id": "generate-pdf",
  "n8n_execution_id": "string",
  "status": "processing|finished|error",
  "candidate_id": "string",
  "resume_id": "string (opcional, recomendado)",
  "pdf_url": "string (S3 URL, obrigatório quando status=finished)",
  "errorMessage": "string (opcional)"
}
```

---

## 🔹 Callback Único da API

Endpoint: `POST /workflow-executions/callback`

Header opcional:

- `x-workflow-token: <N8N_CALLBACK_TOKEN>`

Observações:

- A API aceita aliases em `snake_case` e `camelCase`.
- Campos obrigatórios para tracking: `candidate_id|candidateId`, `n8n_execution_id|n8nExecutionId`, `status`.
- Para persistência de PDF, enviar `pdf_url|pdfUrl` quando `status=finished`.

---

## 📦 Schema Padrão (SSOT)

```json
{
  "resume_data": {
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
    "projects": [{ "title": "string", "stack": "string", "bullets": ["string"], "links": [{ "label": "string", "url": "string" }] }],
    "experience": [{ "role": "string", "company": "string", "date": "string", "bullets": ["string"] }],
    "education": [{ "title": "string", "subtitle": "string", "date": "string" }],
    "languages": [{ "name": "string", "level": "string", "note": "string" }]
  }
}
```