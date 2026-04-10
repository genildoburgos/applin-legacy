# CODEBASE_STATE

> Data da varredura: 2026-04-08  
> Escopo analisado: `api/src` + cruzamento com `infra/terraform` e docs de arquitetura/legado  
> Exclusões: `node_modules`, `dist`, artefatos compilados

## 1. Estrutura de Diretórios (File Tree)

### Visão focada dos módulos principais em `api/src`

```text
api/src/
├── app.module.ts
├── main.ts
├── ai/
│   ├── ai-gateway.service.ts
│   ├── ai.module.ts
│   ├── ai.service.ts
│   ├── extract-cv.types.ts
│   ├── extraction-agent.service.ts
│   ├── optimization-agent.service.ts
│   └── pdf-text-extractor.service.ts
├── aws/
│   └── s3/
│       ├── aws.module.ts
│       └── s3.service.ts
├── core/
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.module.ts
│   │   ├── auth.service.ts
│   │   ├── dto/
│   │   │   └── login.dto.ts
│   │   └── guard/
│   │       ├── auth.guard.ts
│   │       ├── auth-payload.interface.ts
│   │       └── roles.guard.ts
│   ├── users/
│   │   ├── users.controller.ts
│   │   ├── users.module.ts
│   │   ├── users.service.ts
│   │   ├── dto/
│   │   │   ├── create-user.dto.ts
│   │   │   └── list-users-query.dto.ts
│   │   └── entities/
│   │       ├── user.entity.ts
│   │       └── user-role.enum.ts
│   ├── candidate-profiles/
│   │   ├── candidate-profiles.controller.ts
│   │   ├── candidate-profiles.module.ts
│   │   ├── candidate-profiles.service.ts
│   │   ├── dto/
│   │   │   └── upsert-candidate-profile.dto.ts
│   │   └── entities/
│   │       └── candidate-profile.entity.ts
│   ├── resumes/
│   │   ├── resumes.controller.ts
│   │   ├── resumes.module.ts
│   │   ├── resumes.service.ts
│   │   ├── dto/
│   │   │   ├── create-resume.dto.ts
│   │   │   ├── update-resume.dto.ts
│   │   │   ├── generate-resume.dto.ts
│   │   │   └── generate-resume-pdf.dto.ts
│   │   ├── entities/
│   │   │   └── resume.entity.ts
│   │   └── pdf/
│   │       ├── gotenberg-pdf.service.ts
│   │       ├── resume-html-renderer.service.ts
│   │       ├── resume-pdf.service.ts
│   │       └── resume-pdf.types.ts
│   ├── dashboard/
│   │   ├── dashboard.controller.ts
│   │   ├── dashboard.module.ts
│   │   └── dashboard.service.ts
│   └── database/
│       └── dynamodb.module.ts
└── storage/
    └── files/
        ├── files.controller.ts
        ├── files.module.ts
        ├── files.service.ts
        └── dto/
            └── get-presigned-file.dto.ts
```

### Como os papéis estão distribuídos

- **Controllers**: em `core/*/*.controller.ts` e `storage/files/files.controller.ts`.
- **Services**: em `core/*/*.service.ts`, `ai/*.service.ts`, `aws/s3/s3.service.ts`.
- **DTOs**: em subpastas `dto/` por módulo.
- **Entidades/Tipos de persistência**: em `entities/` (interfaces) e tipos auxiliares em `pdf/*.types.ts`.

---

## 2. Contratos de Dados (DTOs e Schemas)

### DTOs principais (campos esperados)

#### Users
- `CreateUserDto`
  - `nome: string` (obrigatório)
  - `email: string` (obrigatório, email)
  - `senha: string` (obrigatório, min 6)
  - `adminToken?: string` (opcional)
- `ListUsersQueryDto`
  - `limit?: number` (1..50)
  - `cursor?: string`

#### Auth
- `LoginDto`
  - `email: string`
  - `senha: string` (min 6)

#### Candidate Profile
- `UpsertCandidateProfileDto`
  - `name?: string`
  - `masterData?: Record<string, unknown>`
  - `email?: string`
  - `phoneE164?: string`
  - `location?: string`

#### Resumes
- `CreateResumeDto`
  - `candidateId: string`
  - `data: Record<string, unknown>`
  - `jobDescription?: string`
- `UpdateResumeDto`
  - `data?: Record<string, unknown>`
  - `jobDescription?: string`
- `GenerateResumeDto`
  - `candidateId?: string`
  - `jobDescription?: string`
  - `resumeData?: Record<string, unknown>`
- `GenerateResumePdfDto`
  - `expiresInSeconds?: number` (60..3600)

#### Files
- `GetPresignedFileDto`
  - `source?: 'resume' | 'candidate-profile'`

### Entidades persistidas hoje

- `UserRecord` (em service): `id`, `nome`, `email`, `senha`, `role?`
- `CandidateProfileEntity`: `id`, `userId`, `name?`, `originalPdfKey?`, `originalPdfUrl?`, `masterData?`, `createdAt`, `updatedAt`
- `ResumeEntity`: `id`, `candidateId`, `data`, `jobDescription?`, `pdfKey?`, `pdfUrl?`, `createdAt`, `updatedAt`

### Modelagem DynamoDB atual (formato dos dados)

**Formato usado no código:**
- O projeto usa `DynamoDBDocumentClient` com `GetCommand/PutCommand/QueryCommand/ScanCommand` de `@aws-sdk/lib-dynamodb`.
- Os itens são enviados em **JSON plano** (`{ id: string, createdAt: number, ... }`).
- **Não** está sendo usado o formato low-level de AttributeValue (`{ S: '...' }`, `{ N: '...' }`).

**Tabelas/índices referenciados em código:**
- `users`: `TABLE_USERS` (fallback `Users`) + GSI `EmailIndex`
- `candidate_profiles`: `TABLE_CANDIDATE_PROFILES` (fallback `applin-candidate-profiles`) + GSI `UserIndex`
- `resumes`: `TABLE_RESUMES` (fallback `applin-resumes`) + GSI `CandidateIndex`

---

## 3. Mapa de Endpoints da API

> `main.ts` não define `setGlobalPrefix`; portanto as rotas são exatamente os paths dos controllers.

### Auth Controller (`/auth`)
- `POST /auth/login` → `AuthService.login(loginDto)`
- `GET /auth/me` → `AuthService.me(userId)`

### Users Controller (`/users`)
- `POST /users` → `UsersService.create(createUserDto)`
  - com regra adicional de cadastro público (`ALLOW_PUBLIC_REGISTRATION` / `ADMIN_REGISTRATION_SECRET`)
- `GET /users` → `UsersService.findAll(limit, cursor)`
  - protegido por `AuthGuard + RolesGuard` e role `ADMIN`

### Candidate Profile Controller (`/candidate-profile`)
- `GET /candidate-profile` → `CandidateProfilesService.getByUserId(userId)`
- `PUT /candidate-profile` → `CandidateProfilesService.upsertByUserId(userId, dto)`
- `POST /candidate-profile/upload` → fluxo encadeado:
  - `S3Service.uploadFile(...)`
  - `CandidateProfilesService.attachOriginalFile(...)`
  - se `AI_USE_GEMINI_EXTRACT=true`:
    - `PdfTextExtractorService.extractTextFromBuffer(...)`
    - `ExtractionAgentService.extractFromDocumentText(...)`
    - `CandidateProfilesService.updateMasterDataByUserId(...)`

### Resumes Controller (`/resumes`)
- `POST /resumes` → valida ownership via `CandidateProfilesService.getById(...)` e cria com `ResumesService.create(dto)`
- `GET /resumes/:id` → `ResumesService.findOne(id)` + valida ownership + sanitiza resposta
- `GET /resumes/candidate/:candidateId` → `ResumesService.findByCandidateId(candidateId)` + valida ownership
- `PATCH /resumes/:id` → `ResumesService.update(id, dto)` + valida ownership
- `POST /resumes/generate` →
  - busca profile (`getById` ou `getByUserId`)
  - otimiza via `OptimizationAgentService.optimize(...)`
  - persiste variante com `ResumesService.create(...)`
- `POST /resumes/:id/generate-pdf` → `ResumePdfService.generateFromResume(resumeId, userId, expiresInSeconds)`

### Files Controller (`/files`)
- `GET /files/:id/presigned-url?source=resume|candidate-profile` → `FilesService.getPresignedUrl(userId, id, source)`

### Dashboard Controller (`/dashboard`)
- `GET /dashboard` → `DashboardService.getUserDashboard(userId)`

---

## 4. Fluxo de Integrações Externas

### DynamoDB

**Onde:**
- `core/database/dynamodb.module.ts`
- services de domínio (`users`, `candidate-profiles`, `resumes`)

**Como:**
- Cria `DynamoDBClient` com credenciais via env (`PROVIDER_ACCESS_KEY_ID`, `PROVIDER_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`, `AWS_REGION`).
- Encapsula em `DynamoDBDocumentClient` (opera com JSON plano).
- Padrão CRUD principal: `PutCommand` para criar/atualizar registro inteiro (estilo upsert full-item), `GetCommand` para chave primária e `QueryCommand` em GSIs.

### S3

**Onde:**
- `aws/s3/s3.service.ts`
- uso em `candidate-profile/upload`, `resume-pdf.service`, `files.service`

**Como:**
- Upload de arquivo (`PutObjectCommand`) para chave versionada por UUID.
- Upload de buffer para PDF gerado (`uploadBufferWithKey`).
- Geração de URL temporária via `getSignedUrl(GetObjectCommand)`.
- Exclusão com `DeleteObjectCommand` (método disponível, não encontrado no fluxo principal atual).

### IA (Gemini) e processamento de texto

**Onde:**
- `ai/ai-gateway.service.ts` (núcleo de chamada ao Gemini)
- `ai/extraction-agent.service.ts` (extração CV)
- `ai/optimization-agent.service.ts` (otimização ATS)
- `ai/pdf-text-extractor.service.ts` (`pdf-parse` local)

**Como:**
- Usa `@google/generative-ai` com `GEMINI_API_KEY`.
- Estratégia com retry (`MAX_ATTEMPTS=3`) + timeout (`120s`) + parse do primeiro JSON retornado.
- Extração e otimização preservam compatibilidade com envelope legado `resume_data`.

### Serviço externo adicional

- **Gotenberg** em `core/resumes/pdf/gotenberg-pdf.service.ts` para converter HTML em PDF (`POST /forms/chromium/convert/html`).

### Estado do legado n8n

- Há rastros/comentários explícitos de fluxo n8n removido no upload de candidate profile.
- Docs legados ainda descrevem callbacks (`/workflow-executions/callback`) e tabela `workflow_executions`, mas esse módulo/endpoint não está implementado no `api/src` atual.

---

## 5. Dívida Técnica e Inconsistências Identificadas (Pontos de Atenção)

1. **Lacunas de ciclo de vida de usuário**
   - Não há endpoints para update de usuário, troca de senha, reset de senha ou deleção.

2. **Entidade de usuário vazia**
   - `core/users/entities/user.entity.ts` define `export class User {}` sem campos, enquanto o contrato real está em interfaces no service.

3. **DTO com campos não persistidos no Candidate Profile**
   - `UpsertCandidateProfileDto` aceita `email`, `phoneE164`, `location`, mas `CandidateProfilesService.upsertByUserId` não persiste esses campos de forma explícita (apenas `name` e `masterData`).

4. **Inconsistência em rota de arquivo por id**
   - `GET /files/:id/presigned-url` com `source=candidate-profile` ignora `:id` e sempre resolve o profile pelo usuário autenticado.

5. **DTO não utilizado no controller de files**
   - `GetPresignedFileDto` existe, porém `FilesController` usa `@Query('source')` diretamente em vez do DTO.

6. **Múltiplos POSTs no domínio de resumes com sobreposição de responsabilidade**
   - `POST /resumes` (criação direta), `POST /resumes/generate` (geração + criação), `POST /resumes/:id/generate-pdf` (artefato final) convivem no mesmo controller; funcional, porém aumenta ambiguidade semântica da API.

7. **Mensagem inconsistente em `POST /resumes/generate`**
   - Se `jobDescription` ausente, o erro lançado fala de “PDF generation ... n8n removed”, embora o endpoint seja de otimização/geração de resume, não de PDF.

8. **Campos de URL presentes nas entidades, mas persistência parcial**
   - `originalPdfUrl` e `pdfUrl` existem nas entidades, porém fluxos principais persistem `originalPdfKey`/`pdfKey`; URLs ficam mais ligadas a presign em runtime.

9. **Potencial desalinhamento de nomes de tabelas (fallback vs Terraform)**
   - Fallbacks no código: `Users`, `applin-candidate-profiles`, `applin-resumes`.
   - Defaults do Terraform: `applin-users-dev`, `applin-candidate-profiles-dev`, `applin-resumes-dev`.
   - Dependência forte de variáveis de ambiente corretas para evitar drift.

10. **Código legado/órfão de IA**
    - `ai/ai.service.ts` permanece no repositório, mas não é provido/exportado em `AiModule` e não possui uso ativo.

11. **Método não referenciado em serviço de resumes**
    - `attachGeneratedPdfByCandidateId` existe em `ResumesService`, mas não há chamadas no código atual.

12. **Desalinhamento parcial entre documentação e implementação atual**
    - Docs de arquitetura/legado ainda listam `workflow_executions` e callbacks n8n, mas o backend atual opera extração/otimização em processo (Gemini) e geração de PDF via Gotenberg + S3.

---

## Resumo executivo

- A base atual está organizada em módulos NestJS claros (`users`, `auth`, `candidate-profile`, `resumes`) com autenticação JWT + guards.
- Persistência usa DynamoDB via `DocumentClient` (JSON plano), sem AttributeValue low-level.
- Integração externa principal migrou para **Gemini in-process** e **Gotenberg** para PDF, mantendo S3 privado com presigned URLs.
- Há pontos de dívida e inconsistência principalmente em contratos não usados, endpoints com sobreposição semântica e resquícios de documentação/fluxo legado n8n.
