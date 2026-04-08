# Applin

Monorepo do MVP de um SaaS para criacao e otimizacao de curriculos ATS-friendly com IA.

## Visao Geral

O projeto segue arquitetura orientada a servicos:

- Frontend (Next.js) consome a API.
- API (NestJS) cuida de autenticacao, persistencia e orquestracao.
- n8n executa processamento assincrono (extracao/otimizacao/geracao de PDF).
- AWS S3 armazena arquivos de forma privada com presigned URLs.
- AWS DynamoDB persiste usuarios, perfil base, resumes e execucoes de workflow.

## Estrutura do Monorepo

```text
applin/
  api/              # Backend NestJS
  infra/terraform/  # IaC Terraform para AWS
  docs/             # Arquitetura, payloads e documentacao de suporte
```

## API (NestJS)

Caminho: `api/`

### Modulos principais

- `core/auth`
- `core/users`
- `core/database`
- `core/candidate-profiles`
- `core/resumes`
- `core/workflow-executions`
- `core/dashboard`
- `core/orchestration`
- `aws/s3`
- `storage/files`
- `storage/images` (legado/suporte)

### Swagger

- URL (dev): `http://localhost:3000/api`
- Autenticacao: Bearer JWT (`Authorize` no Swagger)
- Em producao, Swagger fica desabilitado (`NODE_ENV=production`).

### Baseline de seguranca (API)

- RBAC ativo com roles `user` e `admin`.
- Rotas administrativas exigem `AuthGuard + RolesGuard + @Roles(...)`.
- `GET /users` restrito para `admin`, com paginação (`limit` + `cursor`).
- Rate limit global e regras especificas para:
  - `POST /auth/login`
  - `POST /users`
  - `POST /candidate-profile/upload`
- Upload de CV protegido por:
  - limite de tamanho
  - validacao de MIME
  - validacao de assinatura binaria (`%PDF-`)
- Presigned URL com limites de expiracao (min: 60s, max: 3600s).
- Respostas publicas minimizadas (sem expor `pdfKey`/`pdfUrl`/`originalPdfKey`/`originalPdfUrl`).
- Logs com foco em seguranca (sem `console.log` em fluxos criticos).

### Setup local da API

1. Entrar no diretorio:
   - `cd api`
2. Instalar dependencias:
   - `npm install`
3. Rodar em desenvolvimento:
   - `npm run start:dev`
4. Build:
   - `npm run build`

### Variaveis de ambiente (API)

Obrigatorias para rodar o MVP local:

- `PORT`
- `JWT_SECRET`
- `AWS_REGION`
- `PROVIDER_BUCKET`
- `PROVIDER_ACCESS_KEY_ID`
- `PROVIDER_SECRET_ACCESS_KEY`
- `TABLE_USERS`
- `TABLE_CANDIDATE_PROFILES`
- `TABLE_RESUMES`
- `TABLE_WORKFLOW_EXECUTIONS`
- `N8N_WORKFLOW_EXTRACT_URL`
- `N8N_WORKFLOW_OPTIMIZE_URL`
- `N8N_WORKFLOW_GENERATE_PDF_URL`
- `N8N_CALLBACK_TOKEN`

Opcionais:

- `AWS_SESSION_TOKEN` (quando aplicavel)
- `WORKFLOW_EXECUTION_TTL_DAYS` (default: 180)
- `N8N_TRIGGER_TOKEN`
- `ALLOW_PUBLIC_REGISTRATION` (`true`/`false`)
- `ADMIN_REGISTRATION_SECRET` (obrigatorio quando cadastro publico estiver desativado)
- `CORS_ORIGINS` (origens separadas por virgula)
- `NODE_ENV` (`development`/`production`)

## Infraestrutura (Terraform)

Caminho: `infra/terraform/`

### Recursos provisionados

- Bucket S3 privado para CVs e PDFs.
- Tabela DynamoDB `users` com GSI `EmailIndex`.
- Tabela DynamoDB `candidate_profiles` com GSI `UserIndex`.
- Tabela DynamoDB `resumes` com GSI `CandidateIndex`.
- Tabela DynamoDB `workflow_executions` com GSIs `CandidateStartedAtIndex` e `N8nExecutionIndex`.
- Backend remoto Terraform em S3 com lock table em DynamoDB.

### Comandos uteis

No diretorio `infra/terraform`:

- `terraform init`
- `terraform fmt`
- `terraform validate`
- `terraform plan -var-file="terraform.dev.tfvars" -out="tfplan"`
- `terraform apply "tfplan"`

## Fluxo MVP (alto nivel)

1. Usuario faz upload do CV (PDF).
2. API salva no S3 privado.
3. API dispara workflow no n8n.
4. n8n processa e chama callback na API.
5. API persiste dados nas tabelas DynamoDB.
6. Dashboard agrega dados com joins em aplicacao.
7. Download de arquivo ocorre via presigned URL.

## Endpoints-chave do MVP

- `GET /auth/me`
- `GET /candidate-profile`
- `PUT /candidate-profile`
- `POST /candidate-profile/upload`
- `POST /resumes/generate`
- `GET /resumes/:id`
- `GET /workflow-executions/:id`
- `POST /workflow-executions/callback`
- `GET /files/:id/presigned-url`
- `GET /dashboard`

## Estrategia de armazenamento (`images` vs `files`)

- `storage/files` e o modulo oficial para documentos do MVP (CV e PDF final).
- `storage/images` permanece como legado e suporte para uploads de imagem.
- Novas funcionalidades de curriculo devem usar apenas `storage/files`.
- Remocao de `storage/images` fica para uma fase futura de deprecacao.

## Documentacao complementar

- `docs/arquitetura_cv_ats_mvp.md`
- `docs/terraform_infra.md`
- `docs/n8n_payloads.md`
- `docs/n8n_prompts.md`
- `docs/plano_geral_auditoria_seguranca_api.md`
- `docs/checklist_release_appsec_api.md`