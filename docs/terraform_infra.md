# Infraestrutura Terraform (AWS) — Applin MVP

Este documento descreve a infraestrutura provisionada via IaC (Infrastructure as Code) no diretório `infra/terraform` para o MVP de currículos ATS.

## 1) Decisões Arquiteturais de Infraestrutura

- **Banco de Dados (DynamoDB):** Optamos pelo modo `PAY_PER_REQUEST` (On-Demand) para todas as tabelas. Isso elimina custos de provisionamento ocioso, ideal para um MVP com tráfego inicial imprevisível.
- **Armazenamento de Arquivos (S3):** O bucket de currículos é estritamente privado (`BucketOwnerEnforced`), bloqueando acesso público. A comunicação de arquivos entre o Frontend, o NestJS e o n8n ocorrerá exclusivamente através de URLs Pré-assinadas (Presigned URLs), garantindo a segurança de documentos sensíveis.

## 2) Recursos Provisionados

### AWS S3 (Armazenamento de CVs)
- **Bucket:** `aws_s3_bucket.cv_bucket`
- **Segurança:** Bloqueio total de acesso público e Criptografia Server-Side (`AES256`).
- **Ciclo de Vida:** Regras configuradas para abortar *multipart uploads* incompletos.

### AWS DynamoDB (Multi-Table Design)
As tabelas foram modeladas para suportar Application-Side Joins no NestJS através de GSIs (Global Secondary Indexes).

- `aws_dynamodb_table.users`
  - **PK:** `id` | **GSI 1:** `EmailIndex` (Partition Key: `email`)

- `aws_dynamodb_table.candidate_profiles`
  - **PK:** `id` | **GSI 1:** `UserIndex` (Partition Key: `userId`, Sort Key: `createdAt`)

- `aws_dynamodb_table.resumes`
  - **PK:** `id` | **GSI 1:** `CandidateIndex` (Partition Key: `candidateId`, Sort Key: `createdAt`)

- `aws_dynamodb_table.workflow_executions`
  - **PK:** `id`
  - **GSI 1:** `CandidateStartedAtIndex` (Partition Key: `candidateId`, Sort Key: `startedAt`)
  - **GSI 2:** `N8nExecutionIndex` (Partition Key: `n8nExecutionId`)
  - **TTL (Time to Live):** Habilitado no atributo `expiresAt` para expurgar logs antigos automaticamente.

## 3) Variáveis de Ambiente (`variables.tf`)

Para provisionar, é necessário preencher o arquivo de ambiente (ex: `terraform.dev.tfvars`):

```hcl
aws_region        = "us-east-2"
project_name      = "applin"
environment       = "dev"
cv_bucket_name    = "applin-cvs-private-dev-<ACCOUNT_ID>"

table_users               = "applin-users-dev"
table_candidate_profiles  = "applin-candidate-profiles-dev"
table_resumes             = "applin-resumes-dev"
table_workflow_executions = "applin-workflow-executions-dev"

# Controles de Custo (Mantidos como false no MVP)
enable_dynamodb_pitr                  = false
enable_s3_versioning                  = false
s3_noncurrent_version_expiration_days = 90
workflow_execution_ttl_days           = 180
```

## 4) Guia de Provisionamento

1. **Credenciais AWS:** Exporte suas chaves de acesso no terminal (`AWS_ACCESS_KEY_ID` e `AWS_SECRET_ACCESS_KEY`).
2. **Inicialização:** Execute `terraform init` no diretório `infra/terraform`.
3. **Validação:** Execute `terraform fmt` e `terraform validate`.
4. **Planejamento:** `terraform plan -var-file="terraform.dev.tfvars" -out="tfplan"`.
5. **Aplicação:** `terraform apply "tfplan"`.

## 5) Governança e Custos

A proteção Point-in-Time Recovery (PITR) do DynamoDB e o Versionamento do S3 estão desabilitados por padrão (`false`) para economizar custos durante a fase de testes e validação. Habilite-os em ambientes de Produção alterando as variáveis correspondentes.
