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
  "candidate_id": "string",
  "resume_data": { ...schema }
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
  "candidate_id": "string",
  "resume_data": { ...schema }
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
  "candidate_id": "string",
  "pdf_url": "string (S3 URL)"
}
```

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