# Reconciliação segura do Terraform

O backend é o bucket S3 `gb-core-tfstate-1`, região `us-east-2`, protegido pela tabela DynamoDB `terraform-lock`.

Não há workspaces por ambiente. A pipeline seleciona as chaves:

- `developer`: `infra/terraform.tfstate` (state legado/dev)
- `main`: `infra/prod/terraform.tfstate` (state de produção)

O state de produção não deve ser substituído pelo state de `developer`. Antes do primeiro `apply` de produção, recursos já existentes na AWS devem ser importados na chave `infra/prod/terraform.tfstate`.

## Procedimento

1. Execute o workflow em `main` sem marcar `apply` e revise o `plan`.
2. Configure as variáveis `TF_VAR_*` exatamente como a pipeline, execute `terraform init -reconfigure` com a chave de produção e faça backup do state remoto.
3. Importe somente recursos confirmados como existentes e pertencentes ao ambiente `prod`.
4. Execute novamente `terraform plan` até que não haja criações inesperadas.
5. Só então execute o workflow manual com `apply=true`.

Exemplo de inicialização local para produção:

```bash
terraform -chdir=terraform init -reconfigure \
  -backend-config="bucket=gb-core-tfstate-1" \
  -backend-config="key=infra/prod/terraform.tfstate" \
  -backend-config="region=us-east-2" \
  -backend-config="dynamodb_table=terraform-lock"
```

As tabelas DynamoDB são importadas pelo nome real:

```bash
terraform -chdir=terraform import aws_dynamodb_table.resumes applin-resumes-prod
terraform -chdir=terraform import aws_dynamodb_table.resume_analyses applin-resume-analyses-prod
terraform -chdir=terraform import aws_dynamodb_table.resume_extractions applin-resume-extractions-prod
terraform -chdir=terraform import aws_dynamodb_table.transactions applin-transactions-prod
terraform -chdir=terraform import aws_dynamodb_table.billing_webhook_inbox applin-billing-webhook-inbox-prod
terraform -chdir=terraform import aws_dynamodb_table.whatsapp_webhook_inbox applin-whatsapp-webhook-inbox-prod
terraform -chdir=terraform import aws_dynamodb_table.leads applin-leads-prod
terraform -chdir=terraform import aws_dynamodb_table.services applin-services-prod
terraform -chdir=terraform import aws_dynamodb_table.service_delivery_failures applin-service-delivery-failures-prod
```

Para o bucket de CVs, importe o bucket e suas configurações existentes:

```bash
terraform -chdir=terraform import aws_s3_bucket.cv_bucket applin-cvs-private-prod-genildoburgos
terraform -chdir=terraform import aws_s3_bucket_ownership_controls.cv_bucket_ownership applin-cvs-private-prod-genildoburgos
terraform -chdir=terraform import aws_s3_bucket_public_access_block.cv_bucket_public_access applin-cvs-private-prod-genildoburgos
terraform -chdir=terraform import aws_s3_bucket_server_side_encryption_configuration.cv_bucket_encryption applin-cvs-private-prod-genildoburgos
terraform -chdir=terraform import aws_s3_bucket_versioning.cv_bucket_versioning applin-cvs-private-prod-genildoburgos
terraform -chdir=terraform import aws_s3_bucket_lifecycle_configuration.cv_bucket_lifecycle applin-cvs-private-prod-genildoburgos
```

O bucket de mídia da Evolution deve ser importado somente se o bucket `applin-evolution-media-private-prod-genildoburgos` existir. Como os recursos usam `count`, os endereços incluem `[0]`:

```bash
terraform -chdir=terraform import 'aws_s3_bucket.evolution_bucket[0]' applin-evolution-media-private-prod-genildoburgos
terraform -chdir=terraform import 'aws_s3_bucket_ownership_controls.evolution_bucket_ownership[0]' applin-evolution-media-private-prod-genildoburgos
terraform -chdir=terraform import 'aws_s3_bucket_public_access_block.evolution_bucket_public_access[0]' applin-evolution-media-private-prod-genildoburgos
terraform -chdir=terraform import 'aws_s3_bucket_server_side_encryption_configuration.evolution_bucket_encryption[0]' applin-evolution-media-private-prod-genildoburgos
terraform -chdir=terraform import 'aws_s3_bucket_versioning.evolution_bucket_versioning[0]' applin-evolution-media-private-prod-genildoburgos
terraform -chdir=terraform import 'aws_s3_bucket_lifecycle_configuration.evolution_bucket_lifecycle[0]' applin-evolution-media-private-prod-genildoburgos
```

Não importe a `aws_s3_bucket_policy.cv_bucket_delivery_policy`: a configuração atual mantém o bucket privado (`enable_public_s3_delivery=false`) e usa URLs presigned, evitando o conflito com Block Public Access.
