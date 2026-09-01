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

variable "enable_public_s3_delivery" {
  description = "Permite leitura pública de materiais comprados; mantenha desabilitado ao usar URLs presigned"
  type        = bool
  default     = false
}

variable "table_billing_webhook_inbox" {
  description = "Tabela durável de eventos recebidos do webhook de billing"
  type        = string
  default     = "applin-billing-webhook-inbox-dev"
}

variable "table_whatsapp_webhook_inbox" {
  description = "Tabela durável de eventos recebidos do webhook do WhatsApp/Evolution"
  type        = string
  default     = "applin-whatsapp-webhook-inbox-dev"
}

variable "s3_kit_retention_days" {
  description = "Dias de retenção dos artefatos de kits"
  type        = number
  default     = 30
}

variable "s3_noncurrent_version_expiration_days" {
  description = "Dias para expirar versÃµes antigas de objetos quando versionamento estiver habilitado"
  type        = number
  default     = 90
}

variable "table_leads" {
  description = "Nome da tabela de captura de leads"
  type        = string
  default     = "applin-leads-dev"
}

variable "table_services" {
  description = "Nome da tabela de serviços gerados"
  type        = string
  default     = "applin-services-dev"
}

variable "table_service_delivery_failures" {
  description = "Nome da tabela de falhas de entrega (DLQ) dos serviços"
  type        = string
  default     = "applin-service-delivery-failures-dev"
}

variable "enable_stg_bucket" {
  description = "Cria o bucket S3 de homologação (stg) espelhando a configuração do prod"
  type        = bool
  default     = false
}

variable "cv_bucket_stg_name" {
  description = "Nome globalmente único do bucket privado de homologação (stg)"
  type        = string
  default     = "applin-cvs-private-stg-genildoburgos"
}

variable "enable_evolution_bucket" {
  description = "Cria o bucket S3 privado dedicado à mídia da Evolution API"
  type        = bool
  default     = true
}

variable "evolution_bucket_name" {
  description = "Nome globalmente único do bucket privado de mídia da Evolution API"
  type        = string
  default     = "applin-evolution-media-private-dev-genildoburgos"
}

variable "evolution_media_retention_days" {
  description = "Dias de retenção da mídia da Evolution API (0 desabilita a expiração)"
  type        = number
  default     = 0
}
