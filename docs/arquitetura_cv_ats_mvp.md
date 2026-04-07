# Arquitetura de Currículos ATS — MVP Enxuto (V1)

> **Status:** MVP validável com base sólida para evolução
> **Data:** 2026-04-06
> **Objetivo:** Reduzir complexidade mantendo S3 privado, Dynamo Db e processamento assíncrono com n8n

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
S3 + DynamoDB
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
* AWS SDK v3 (DynamoDB Client)
* DynamoDB (NoSQL)

### Infra

* Docker (n8n local)
* AWS DynamoDB (Banco de Dados On-Demand)
* AWS S3 (Armazenamento Privado)
* Terraform (IaC)

---

## 5) Modelo de Dados (DynamoDB Multi-Table Design)

Como utilizamos um banco NoSQL, a modelagem utiliza Tabelas Separadas com Índices Secundários Globais (GSIs) para buscas rápidas.

### Tabela: users

* PK (Partition Key): id (String - UUID)
* GSI (EmailIndex): email (Permite buscar usuário pelo e-mail no login)
* Atributos: password_hash, created_at

### Tabela: candidate_profiles

* PK (Partition Key): id (String - UUID)
* GSI (UserIndex): user_id (Permite buscar o perfil atrelado a um usuário)
* Atributos: name, original_pdf_url, master_data (Map/JSON), created_at

### Tabela: resumes

* PK (Partition Key): id (String - UUID)
* GSI (CandidateIndex): candidate_id (Permite buscar todos os currículos de um candidato)
* Atributos: data (Map/JSON), pdf_url, created_at

### Tabela: workflow_executions

* PK (Partition Key): id (String - UUID)
* GSI (CandidateStartedAtIndex): candidate_id (Busca execuções por candidato)
* GSI (N8nExecutionIndex): n8n_execution_id (Busca pelo ID do webhook do n8n)
* Atributos: workflow_id, status, error_message, started_at, finished_at

### 5.1) Estratégia de Relacionamento: Application-Side Joins (NestJS)

Devido à ausência de JOINs nativos no DynamoDB e à adoção do Multi-Table Design, a agregação de dados será feita na camada de aplicação (Backend).

Como funciona o fluxo de leitura:

1. O Frontend solicita os dados completos do dashboard do usuário.
2. O NestJS dispara consultas paralelas ao DynamoDB utilizando Promise.all().
3. Exemplo de execução concorrente:
   * Query 1: Busca o user na tabela users.
   * Query 2: Busca o candidate_profile no GSI UserIndex.
   * Query 3: Busca os resumes no GSI CandidateIndex.
4. O NestJS faz o merge desses objetos em memória e devolve um payload unificado (JSON) para o Frontend.

Vantagem: Mantém a flexibilidade do esquema de dados para o MVP e isola a complexidade das consultas dentro dos Services do NestJS.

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
4. Backend salva a versão gerada na tabela `resumes`

---

### Fluxo 3 — Edição Humana

1. Frontend exibe o `resume` gerado
2. Usuário revisa, compara e ajusta o conteúdo
3. Usuário confirma em "Salvar/Gerar Currículo"
4. Backend atualiza o JSON do `resume`


### Fluxo 4 — Fábrica de PDF

1. Backend chama n8n (Workflow 3) com JSON revisado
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

### Estratégia de módulos de storage

* `storage/files` é o módulo oficial para documentos do MVP (CV e PDF final)
* `storage/images` permanece como legado/suporte e não deve receber novas features de currículo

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
