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

variable "table_candidate_profiles" {
  description = "Nome da tabela de perfis de candidatos"
  type        = string
  default     = "applin-candidate-profiles-dev"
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

variable "table_global_metrics" {
  description = "Nome da tabela de métricas globais"
  type        = string
  default     = "applin-global-metrics-dev"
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

# =============================================================================
# EC2 Variables
# =============================================================================

variable "ec2_instance_type" {
  description = "Tipo da instancia EC2. t4g.small (ARM Graviton, mais barato) ou t3a.small (x86)."
  type        = string
  default     = "t4g.small"

  validation {
    condition     = contains(["t4g.micro", "t4g.small", "t4g.medium", "t3a.micro", "t3a.small", "t3a.medium"], var.ec2_instance_type)
    error_message = "Use t4g.* (ARM) ou t3a.* (x86) para custo otimizado."
  }
}

variable "ec2_ssh_public_key" {
  description = "Chave SSH publica para acesso a instancia EC2 (conteudo do arquivo .pub da sua VPS atual)."
  type        = string
  sensitive   = true
}

variable "ssh_allowed_cidr" {
  description = "CIDR liberado para SSH (porta 22). Use seu IP: ex: 177.10.20.30/32. Padrao aberto — restrinja apos o primeiro acesso."
  type        = string
  default     = "0.0.0.0/0"
}
