# Applin

Monorepo do MVP de um SaaS para otimização de currículos ATS, 100% code-driven.

## Visão Geral da Arquitetura (Fluxo de Dados)

```text
Frontend (Next.js)
   -> API NestJS (Auth, RBAC, validação, contratos)
   -> S3 (upload/download privado via presigned URL)
   -> Extração/Otimização ATS (Gemini in-process no NestJS)
   -> Render HTML (template nativo)
   -> Gotenberg (HTML -> PDF)
   -> S3 (PDF final privado)
   -> Dashboard (Application-Side Joins no DynamoDB)
```

### Módulos ativos do backend

- `ai`
- `core/auth`
- `core/users`
- `core/database`
- `core/candidate-profiles`
- `core/resumes`
- `core/dashboard`
- `aws/s3`
- `storage/files`

## Pré-requisitos e Stack

### Stack imutável do MVP

- **Backend central:** NestJS + TypeScript (`SOLID` e `DDD`)
- **Banco/Storage:** AWS DynamoDB + AWS S3
- **IA:** Google Gemini via `@google/generative-ai` (in-process)
- **PDF Factory:** Gotenberg em Docker (Chromium headless)
- **Documentação de rotas:** Swagger (`/api` em ambiente não-prod)

### Pré-requisitos locais

- Node.js 18+
- npm 9+
- Docker + Docker Compose
- Credenciais AWS válidas (DynamoDB + S3)

## Variáveis de Ambiente Necessárias

`api/.env` (base mínima para subir o backend com IA e PDF):

| Variável | Obrigatória | Uso |
|---|---:|---|
| `PORT` | Sim | Porta HTTP da API |
| `NODE_ENV` | Sim | `development` / `production` |
| `CORS_ORIGINS` | Sim | Origens permitidas (CSV) |
| `JWT_SECRET` | Sim | Assinatura JWT |
| `ALLOW_PUBLIC_REGISTRATION` | Sim | Habilita/Desabilita cadastro público |
| `ADMIN_REGISTRATION_SECRET` | Condicional | Obrigatória quando `ALLOW_PUBLIC_REGISTRATION=false` |
| `AWS_REGION` | Sim | Região AWS |
| `PROVIDER_BUCKET` | Sim | Bucket S3 privado |
| `PROVIDER_ACCESS_KEY_ID` | Sim | Access key AWS |
| `PROVIDER_SECRET_ACCESS_KEY` | Sim | Secret key AWS |
| `AWS_SESSION_TOKEN` | Sim (estado atual) | Token de sessão AWS (o código atual usa `getOrThrow`) |
| `TABLE_USERS` | Sim | Tabela de usuários |
| `TABLE_CANDIDATE_PROFILES` | Sim | Tabela de perfis base |
| `TABLE_RESUMES` | Sim | Tabela de currículos |
| `GEMINI_API_KEY` | Sim | Chave do Gemini |
| `GEMINI_MODEL_EXTRACT` | Opcional | Default: `gemini-2.5-flash` |
| `GEMINI_MODEL_OPTIMIZE` | Opcional | Default: `gemini-2.5-flash` |
| `AI_USE_GEMINI_EXTRACT` | Sim | Liga/desliga extração no upload |
| `GOTENBERG_URL` | Sim | URL do serviço Gotenberg |
| `GOTENBERG_TIMEOUT_MS` | Opcional | Timeout para geração PDF |

Exemplo rápido de `.env` está em `api/.env.example`.

## Como rodar o projeto localmente

### 1) API + Gotenberg (fluxo recomendado)

```powershell
Set-Location "c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api"
npm install
docker compose up -d api gotenberg
```

Serviços esperados:

- API: `http://localhost:3000`
- Swagger: `http://localhost:3000/api`
- Gotenberg: `http://localhost:3333`

### 2) Tunnel (opcional)

Use apenas quando precisar expor a API externamente no ambiente local.

```powershell
Set-Location "c:\Users\GenildoBurgosBarros\Documents\Documentação\applin\api"
docker compose up -d tunnel
```

Pré-condição: `TUNNEL_TOKEN` configurado no `api/.env`.

## Contratos de API (Controllers/DTOs)

Todos os endpoints abaixo exigem JWT, exceto criação de usuário e login.

### Auth (`api/src/core/auth`)

| Método | Rota | Contrato |
|---|---|---|
| `POST` | `/auth/login` | `LoginDto`: `email`, `password` |
| `GET` | `/auth/me` | Retorna usuário autenticado |

### Users (`api/src/core/users`)

| Método | Rota | Contrato |
|---|---|---|
| `POST` | `/users` | `CreateUserDto`: `name`, `email`, `password`, `adminToken?` |
| `PATCH` | `/users/me` | `UpdateMeDto`: atualização parcial do usuário |
| `GET` | `/users` | Admin only, query: `limit`, `cursor` |

### Candidate Profile (`api/src/core/candidate-profiles`)

| Método | Rota | Contrato |
|---|---|---|
| `GET` | `/candidate-profile` | Retorna perfil base do usuário autenticado |
| `PATCH` | `/candidate-profile` | `UpsertCandidateProfileDto` (edição parcial recomendada) |
| `PUT` | `/candidate-profile` | Mesmo contrato, marcado como legado/deprecated |
| `POST` | `/candidate-profile/upload` | `multipart/form-data` com `file` (PDF até 5MB) |

`POST /candidate-profile/upload` aplica:

- validação de MIME (`application/pdf`)
- validação de assinatura binária (`%PDF-`)
- extração Gemini condicionada por `AI_USE_GEMINI_EXTRACT=true`

### Resumes (`api/src/core/resumes`)

| Método | Rota | Contrato |
|---|---|---|
| `POST` | `/resumes` | `CreateResumeDto` (variante manual) |
| `GET` | `/resumes/candidate/:candidateId` | Lista currículos por candidato |
| `GET` | `/resumes/:id` | Obtém currículo por ID |
| `PATCH` | `/resumes/:id` | `UpdateResumeDto` |
| `POST` | `/resumes/generate` | `GenerateResumeDto` (`jobDescription` obrigatório) |
| `POST` | `/resumes/:id/generate-pdf` | `GenerateResumePdfDto` (`expiresInSeconds?`) |

### Files (`api/src/storage/files`)

| Método | Rota | Contrato |
|---|---|---|
| `GET` | `/files/:id/presigned-url` | Query `source?`: `resume` \| `candidate-profile` |

### Dashboard (`api/src/core/dashboard`)

| Método | Rota | Contrato |
|---|---|---|
| `GET` | `/dashboard` | Payload agregado por usuário autenticado |

## Navegação principal da documentação

Documentação canônica:

- `README.md`
- `api/README.md`
- `docs/arquitetura_cv_ats_mvp.md`
- `docs/terraform_infra.md`
- `docs/fluxo_pratico_checagem_api_producao.md`
- `docs/resume/src/index.ts`

Diretriz de navegação:

- `docs/legacy` permanece **fora da navegação principal**, somente para histórico técnico.
- `docs/features` permanece **fora da navegação principal**, somente para histórico de planejamento.