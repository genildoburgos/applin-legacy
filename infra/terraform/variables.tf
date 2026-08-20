variable "aws_region" {
  description = "RegiÃ£o AWS onde os recursos serÃ£o criados"
  type        = string
  default     = "us-east-2"
}

variable "project_name" {
  description = "Nome do projeto para nomenclatura de recursos"
  type        = string
  default     = "applin"
}

variable "environment" {
  description = "Ambiente da infraestrutura (dev, stg, prod)"
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "stg", "prod"], var.environment)
    error_message = "O valor de environment deve ser: dev, stg ou prod."
  }
}

variable "cv_bucket_name" {
  description = "Nome globalmente Ãºnico do bucket privado para CVs enviados/gerados"
  type        = string
  default     = "applin-cvs-private-dev-genildoburgos"
}

variable "table_resumes" {
  description = "Nome da tabela de currÃ­culos gerados/editados"
  type        = string
  default     = "applin-resumes-dev"
}

variable "table_transactions" {
  description = "Nome da tabela de transaÃ§Ãµes de billing/webhook"
  type        = string
  default     = "applin-transactions-dev"
}

variable "table_resume_analyses" {
  description = "Nome da tabela de anÃ¡lises de alinhamento dos currÃ­culos"
  type        = string
  default     = "applin-resume-analyses-dev"
}

variable "table_resume_extractions" {
  description = "Nome da tabela temporaria de pre-extracao de curriculos"
  type        = string
  default     = "applin-resume-extractions-dev"
}

variable "table_candidate_profiles" {
  description = "Nome da tabela de perfis de candidatos"
  type        = string
  default     = "applin-candidate-profiles-dev"
}

variable "table_app_accounts" {
  description = "Nome da tabela de contas da aplicacao"
  type        = string
  default     = "applin-app-accounts-dev"
}

variable "table_app_auth_challenges" {
  description = "Nome da tabela de desafios temporarios da autenticacao da aplicacao"
  type        = string
  default     = "applin-app-auth-challenges-dev"
}

variable "table_app_auth_sessions" {
  description = "Nome da tabela de sessoes da autenticacao da aplicacao"
  type        = string
  default     = "applin-app-auth-sessions-dev"
}

variable "enable_dynamodb_pitr" {
  description = "Habilita Point-in-Time Recovery nas tabelas DynamoDB (aumenta custo)"
  type        = bool
  default     = false
}

variable "enable_s3_versioning" {
  description = "Habilita versionamento no bucket de CVs (aumenta armazenamento)"
  type        = bool
  default     = false
}

variable "s3_noncurrent_version_expiration_days" {
  description = "Dias para expirar versÃµes antigas de objetos quando versionamento estiver habilitado"
  type        = number
  default     = 90
}

variable "table_email_campaigns" {
  description = "Nome da tabela de campanhas de e-mail de recuperacao"
  type        = string
  default     = "applin-email-campaigns-dev"
}

variable "table_leads" {
  description = "Nome da tabela de captura de leads"
  type        = string
  default     = "applin-leads-dev"
}

variable "table_kits" {
  description = "Nome da tabela de kits de candidatura gerados"
  type        = string
  default     = "applin-kits-dev"
}

variable "table_delivery_failures" {
  description = "Nome da tabela de falhas de entrega (DLQ) dos kits"
  type        = string
  default     = "applin-delivery-failures-dev"
}
