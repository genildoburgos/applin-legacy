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

1. Usuário envia PDF bruto (com vaga opcional)
2. Backend valida formato/tamanho e faz upload no S3
3. Backend chama n8n (Workflow 1) com a URL do arquivo
4. n8n extrai os dados com IA e envia callback para a API
5. Backend salva o JSON intocado em `master_data`

---

### Fluxo 2 — Otimização ATS

1. Após salvar `master_data`, se houver vaga, Backend chama n8n (Workflow 2)
2. n8n recebe `master_data` + vaga e reescreve o currículo para ATS
3. n8n envia callback para a API
4. Backend salva a versão gerada na tabela `resume_variants`

---

### Fluxo 3 — Edição Humana

1. Frontend exibe a `resume_variant` gerada
2. Usuário revisa, compara e ajusta o conteúdo
3. Usuário confirma em "Salvar/Gerar Currículo"
4. Backend atualiza o JSON da `resume_variant`


### Fluxo 4 — Fábrica de PDF

1. Backend chama n8n (Workflow 3) com JSON revisado + `has_watermark`
2. n8n injeta dados no template HTML
3. n8n converte HTML para PDF (Gotenberg)
4. n8n envia PDF ao S3 e faz callback final para a API
5. Backend persiste a `pdf_url` e finaliza a execução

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
