# Infraestrutura Terraform (AWS) — Applin MVP

Este documento descreve a infraestrutura provisionada em `infra/terraform` para o MVP de currículos ATS.

## 1) Recursos provisionados

### S3 (privado para CVs)
- Bucket: `aws_s3_bucket.cv_bucket`
- Uso: armazenar CVs submetidos e gerados (acesso via URL assinada pela API)
- Segurança:
  - Bloqueio total de acesso público
  - Criptografia server-side (`AES256`)
  - Ownership `BucketOwnerEnforced`
- Custo/manutenibilidade:
  - Versionamento opcional (`enable_s3_versioning`)
  - Lifecycle para abortar multipart uploads incompletos
  - Expiração de versões antigas opcional

### DynamoDB (on-demand)
Todas as tabelas usam `PAY_PER_REQUEST` (cobrança por uso, ideal para MVP).

- `aws_dynamodb_table.users`
  - PK: `id`
  - GSI: `EmailIndex` (`email`)

- `aws_dynamodb_table.candidate_profiles`
  - PK: `id`
  - GSI: `UserIndex` (`userId`, `createdAt`)

- `aws_dynamodb_table.resumes`
  - PK: `id`
  - GSI: `CandidateIndex` (`candidateId`, `createdAt`)

- `aws_dynamodb_table.workflow_executions`
  - PK: `id`
  - GSI: `CandidateStartedAtIndex` (`candidateId`, `startedAt`)
  - GSI: `N8nExecutionIndex` (`n8nExecutionId`)
  - TTL habilitado em `expiresAt`

Segurança adicional em DynamoDB:
- Server-side encryption habilitada em todas as tabelas
- PITR opcional por variável (`enable_dynamodb_pitr`)

## 2) Variáveis principais

Definidas em `variables.tf`:
- `aws_region` (default `us-east-2`)
- `project_name` (default `applin`)
- `environment` (`dev|stg|prod`)
- `cv_bucket_name` (deve ser globalmente único)
- `table_users`
- `table_candidate_profiles`
- `table_resumes`
- `table_workflow_executions`
- `enable_dynamodb_pitr` (default `false`)
- `enable_s3_versioning` (default `false`)
- `s3_noncurrent_version_expiration_days`
- `workflow_execution_ttl_days`

## 3) Pré-requisitos

- Terraform `>= 1.5.0`
- AWS CLI configurado
- Permissões IAM para S3, DynamoDB e backend remoto do Terraform
- Backend remoto já existente:
  - Bucket de state: `gb-core-tfstate-1`
  - Tabela de lock: `terraform-lock`

## 4) Provisionamento (passo a passo)

### 4.1 Export de credenciais AWS (sessão local)
> Use credenciais de um usuário/role com permissão de criar os recursos.

```bash
export AWS_ACCESS_KEY_ID="SUA_ACCESS_KEY"
export AWS_SECRET_ACCESS_KEY="SUA_SECRET_KEY"
# se usar credencial temporária (STS), inclua também:
export AWS_SESSION_TOKEN="SEU_SESSION_TOKEN"

export AWS_DEFAULT_REGION="us-east-2"
export AWS_REGION="us-east-2"
```

### 4.2 (Opcional) confirmar identidade ativa
```bash
aws sts get-caller-identity
```

### 4.3 Ir para diretório Terraform
```bash
cd infra/terraform
```

### 4.4 Criar arquivo de variáveis por ambiente
Exemplo `terraform.dev.tfvars`:

```hcl
aws_region        = "us-east-2"
project_name      = "applin"
environment       = "dev"
cv_bucket_name    = "applin-cvs-private-dev-<ACCOUNT_ID>"

table_users               = "applin-users-dev"
table_candidate_profiles  = "applin-candidate-profiles-dev"
table_resumes             = "applin-resumes-dev"
table_workflow_executions = "applin-workflow-executions-dev"

enable_dynamodb_pitr                 = false
enable_s3_versioning                 = false
s3_noncurrent_version_expiration_days = 90
workflow_execution_ttl_days           = 180
```

### 4.5 Inicializar o Terraform
```bash
terraform init
```

### 4.6 Formatar e validar
```bash
terraform fmt
terraform validate
```

### 4.7 Planejar mudanças
```bash
terraform plan -var-file="terraform.dev.tfvars" -out="tfplan"
```

### 4.8 Aplicar infraestrutura
```bash
terraform apply "tfplan"
```

### 4.9 Conferir outputs
```bash
terraform output
```

## 5) Comandos úteis

### Ver drift
```bash
terraform plan -var-file="terraform.dev.tfvars"
```

### Destruir ambiente (cuidado)
```bash
terraform destroy -var-file="terraform.dev.tfvars"
```

## 6) Observações de custo

- `PAY_PER_REQUEST` em DynamoDB evita provisionamento ocioso no MVP
- Mantenha `enable_dynamodb_pitr = false` e `enable_s3_versioning = false` no início para reduzir custo
- Habilite PITR/versionamento apenas quando houver exigência de recuperação/auditoria
- Use naming por ambiente (`-dev`, `-stg`, `-prod`) para governança
