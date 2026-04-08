variable "aws_region" {
  description = "Região AWS onde os recursos serão criados"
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
  description = "Nome globalmente único do bucket privado para CVs enviados/gerados"
  type        = string
  default     = "applin-cvs-private-dev-genildoburgos"
}

variable "table_users" {
  description = "Nome da tabela de usuários"
  type        = string
  default     = "applin-users-dev"
}

variable "table_candidate_profiles" {
  description = "Nome da tabela de perfis base do candidato"
  type        = string
  default     = "applin-candidate-profiles-dev"
}

variable "table_resumes" {
  description = "Nome da tabela de currículos gerados/editados"
  type        = string
  default     = "applin-resumes-dev"
}

variable "table_workflow_executions" {
  description = "Nome da tabela de execuções de workflow (n8n)"
  type        = string
  default     = "applin-workflow-executions-dev"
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
  description = "Dias para expirar versões antigas de objetos quando versionamento estiver habilitado"
  type        = number
  default     = 90
}

variable "workflow_execution_ttl_days" {
  description = "Dias para expiração automática de registros operacionais em workflow_executions"
  type        = number
  default     = 180
}

variable "n8n_workflow_extract_url" {
  description = "Webhook URL do n8n para extração de CV"
  type        = string
  default     = ""
}

variable "n8n_workflow_optimize_url" {
  description = "Webhook URL do n8n para otimização ATS"
  type        = string
  default     = ""
}

variable "n8n_workflow_generate_pdf_url" {
  description = "Webhook URL do n8n para geração de PDF"
  type        = string
  default     = ""
}

