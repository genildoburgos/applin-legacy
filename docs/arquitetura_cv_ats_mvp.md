# Arquitetura de Currículos ATS — MVP Enxuto (V1)

> **Status:** MVP validável com base sólida para evolução
> **Data:** 2026-04-01
> **Objetivo:** Reduzir complexidade mantendo S3 privado e processamento assíncrono com n8n

---

## 1) Objetivo do Produto

Construir um SaaS simples para gerar currículos ATS-friendly com IA, permitindo edição humana antes da geração final do PDF.

---

## 2) Princípios Essenciais

1. **Human-in-the-loop:** IA gera conteúdo, usuário revisa antes do PDF
2. **Sem alucinação:** IA não inventa dados
3. **Assíncrono leve:** n8n apenas para processamento pesado
4. **Fonte única:** apenas um perfil base por usuário
5. **S3 privado:** arquivos protegidos com presigned URL

---

## 3) Arquitetura Simplificada

```text
Frontend (Next.js)
   ↓
Backend (NestJS)
   ↓
n8n (IA + PDF)
   ↓
S3 + PostgreSQL
```

### Responsabilidades

* **Frontend:** upload, edição e download
* **Backend:** autenticação, persistência e orquestração
* **n8n:** extração de dados + geração de PDF
* **S3:** armazenamento privado

---

## 4) Stack

### Frontend

* Next.js
* TypeScript
* Tailwind

### Backend

* NestJS
* Prisma
* PostgreSQL

### Infra

* Docker
* n8n
* S3

---

## 5) Modelo de Dados (Simplificado)

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE,
  password_hash TEXT,
  created_at TIMESTAMP
);

CREATE TABLE candidate_profiles (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  name TEXT,
  original_pdf_url TEXT,
  master_data JSONB,
  created_at TIMESTAMP
);

CREATE TABLE resumes (
  id UUID PRIMARY KEY,
  candidate_id UUID REFERENCES candidate_profiles(id),
  data JSONB,
  pdf_url TEXT,
  created_at TIMESTAMP
);

CREATE TABLE workflow_executions (
  id UUID PRIMARY KEY,
  candidate_id UUID REFERENCES candidate_profiles(id),
  workflow_id TEXT,
  n8n_execution_id TEXT,
  status TEXT, -- RUNNING | SUCCESS | ERROR | CANCELLED
  error_message TEXT,
  started_at TIMESTAMP,
  finished_at TIMESTAMP
)
```

---

## 6) Contrato JSON (Simplificado)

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
  "projects": [{ "title": "string", "stack": "string", "bullets": ["string"], "links": [{ "label": "string", "url": "string" }] }],
  "experience": [{ "role": "string", "company": "string", "date": "string", "bullets": ["string"] }],
  "education": [{ "title": "string", "subtitle": "string", "date": "string" }],
  "languages": [{ "name": "string", "level": "string", "note": "string" }]
}
```

---

## 7) Fluxos

### Fluxo 1 — Upload e Extração

1. Usuário envia PDF
2. Backend valida e envia para S3
3. Backend chama n8n
4. n8n extrai dados com IA
5. Backend salva em `master_data`

---

### Fluxo 2 — Edição

1. Frontend exibe dados
2. Usuário edita
3. Backend salva diretamente

---

### Fluxo 3 — Geração de PDF

1. Usuário solicita geração
2. Backend chama n8n
3. n8n otimiza resumo
3. n8n gera HTML + PDF
4. PDF salvo no S3
5. Backend retorna URL segura


### Fluxo 4 — Call back em workflow_executions

1. n8n é acionado 
2. n8n registra call back via https 

---

## 8) Endpoints

### Auth

* `GET /auth/me`


### Perfil base (fonte única)

* `GET /candidate-profile`
* `PUT /candidate-profile`

### Upload e extração

* `POST /candidate-profile/upload`

### Geração de currículo final

* `POST /resumes/generate`
* `GET /resumes/:id`

### Execuções (monitoramento)

* `GET /workflow-executions/:id`
* `POST /workflow-executions/callback`

### Arquivos

* `GET /files/:id/presigned-url`

---

## 9) Segurança

* S3 privado
* URLs temporárias
* Upload apenas PDF
* Limite de 5MB

---

## 10) Fora do Escopo (Por Agora)

* ❌ Sistema de créditos
* ❌ Múltiplas versões
* ❌ Pagamentos
* ❌ Webhooks complexos
* ❌ Histórico de alterações

---

## 11) Critérios de Pronto

* Upload funcional
* Extração com IA funcionando
* Edição manual disponível
* Geração de PDF funcional
* Download seguro via S3

---

## 12) Evolução Planejada

1. Versões de currículo
2. Otimização por vaga
3. Sistema de créditos
4. Webhooks avançados
5. Escala com workers

---

**Fim — MVP enxuto com base sólida para crescimento**
