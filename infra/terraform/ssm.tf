# =============================================================================
# SSM Parameter Store — Secrets da API Applin
#
# IMPORTANTE: Os valores abaixo são placeholders.
# Preencha via AWS Console ou CLI ANTES de rodar o bootstrap da EC2:
#
#   aws ssm put-parameter \
#     --name "/applin/prod/JWT_SECRET" \
#     --value "seu-valor-real" \
#     --type SecureString \
#     --overwrite \
#     --region us-east-2
#
# O script bootstrap.sh.tpl faz o pull de todos os parâmetros
# sob /${project_name}/${environment}/ e gera o .env automaticamente.
# =============================================================================

locals {
  ssm_prefix = "/${var.project_name}/${var.environment}"
}

# --- App / Runtime ---

resource "aws_ssm_parameter" "node_env" {
  name  = "${local.ssm_prefix}/NODE_ENV"
  type  = "String"
  value = var.environment == "prod" ? "production" : var.environment
}

resource "aws_ssm_parameter" "port" {
  name  = "${local.ssm_prefix}/PORT"
  type  = "String"
  value = "3000"
}

resource "aws_ssm_parameter" "cors_origins" {
  name  = "${local.ssm_prefix}/CORS_ORIGINS"
  type  = "String"
  value = "PLACEHOLDER_CORS_ORIGINS"
}

resource "aws_ssm_parameter" "frontend_url" {
  name  = "${local.ssm_prefix}/FRONTEND_URL"
  type  = "String"
  value = "PLACEHOLDER_FRONTEND_URL"
}

# --- Auth / Security ---

resource "aws_ssm_parameter" "jwt_secret" {
  name  = "${local.ssm_prefix}/JWT_SECRET"
  type  = "SecureString"
  value = "PLACEHOLDER_JWT_SECRET"

  lifecycle {
    ignore_changes = [value]
  }
}

resource "aws_ssm_parameter" "jwt_expires_in" {
  name  = "${local.ssm_prefix}/JWT_EXPIRES_IN"
  type  = "String"
  value = "8h"
}

resource "aws_ssm_parameter" "admin_username" {
  name  = "${local.ssm_prefix}/ADMIN_USERNAME"
  type  = "SecureString"
  value = "PLACEHOLDER_ADMIN_USERNAME"

  lifecycle {
    ignore_changes = [value]
  }
}

resource "aws_ssm_parameter" "admin_password_hash" {
  name  = "${local.ssm_prefix}/ADMIN_PASSWORD_HASH"
  type  = "SecureString"
  value = "PLACEHOLDER_ADMIN_PASSWORD_HASH"

  lifecycle {
    ignore_changes = [value]
  }
}

# --- Email / Resend ---

resource "aws_ssm_parameter" "resend_api_key" {
  name  = "${local.ssm_prefix}/RESEND_API_KEY"
  type  = "SecureString"
  value = "PLACEHOLDER_RESEND_API_KEY"

  lifecycle {
    ignore_changes = [value]
  }
}

resource "aws_ssm_parameter" "mail_from" {
  name  = "${local.ssm_prefix}/MAIL_FROM"
  type  = "String"
  value = "PLACEHOLDER_MAIL_FROM"
}

# --- AWS / DynamoDB / S3 ---
# NOTE: PROVIDER_ACCESS_KEY_ID e PROVIDER_SECRET_ACCESS_KEY NÃO são necessários
# na EC2 — o Instance Profile (IAM Role) assume essas credenciais automaticamente.
# Apenas defina AWS_REGION e os nomes de tabelas/bucket.

resource "aws_ssm_parameter" "aws_region" {
  name  = "${local.ssm_prefix}/AWS_REGION"
  type  = "String"
  value = var.aws_region
}

resource "aws_ssm_parameter" "provider_bucket" {
  name  = "${local.ssm_prefix}/PROVIDER_BUCKET"
  type  = "String"
  value = aws_s3_bucket.cv_bucket.id
}

resource "aws_ssm_parameter" "table_resumes" {
  name  = "${local.ssm_prefix}/TABLE_RESUMES"
  type  = "String"
  value = aws_dynamodb_table.resumes.name
}

resource "aws_ssm_parameter" "table_resume_analyses" {
  name  = "${local.ssm_prefix}/TABLE_RESUME_ANALYSES"
  type  = "String"
  value = aws_dynamodb_table.resume_analyses.name
}

resource "aws_ssm_parameter" "table_transactions" {
  name  = "${local.ssm_prefix}/TABLE_TRANSACTIONS"
  type  = "String"
  value = aws_dynamodb_table.transactions.name
}

resource "aws_ssm_parameter" "table_candidate_profiles" {
  name  = "${local.ssm_prefix}/TABLE_CANDIDATE_PROFILES"
  type  = "String"
  value = aws_dynamodb_table.candidate_profiles.name
}

resource "aws_ssm_parameter" "table_global_metrics" {
  name  = "${local.ssm_prefix}/TABLE_GLOBAL_METRICS"
  type  = "String"
  value = aws_dynamodb_table.global_metrics.name
}

resource "aws_ssm_parameter" "table_email_campaigns" {
  name  = "${local.ssm_prefix}/TABLE_EMAIL_CAMPAIGNS"
  type  = "String"
  value = aws_dynamodb_table.email_campaigns.name
}

resource "aws_ssm_parameter" "table_leads" {
  name  = "${local.ssm_prefix}/TABLE_LEADS"
  type  = "String"
  value = aws_dynamodb_table.leads.name
}

# --- AI / Gemini ---

resource "aws_ssm_parameter" "gemini_api_keys" {
  name  = "${local.ssm_prefix}/GEMINI_API_KEYS"
  type  = "SecureString"
  value = "PLACEHOLDER_GEMINI_API_KEYS"

  lifecycle {
    ignore_changes = [value]
  }
}

resource "aws_ssm_parameter" "ai_model_primary" {
  name  = "${local.ssm_prefix}/AI_MODEL_PRIMARY"
  type  = "String"
  value = "gemini-2.5-flash"
}

resource "aws_ssm_parameter" "ai_model_medium" {
  name  = "${local.ssm_prefix}/AI_MODEL_MEDIUM"
  type  = "String"
  value = "gemini-2.5-flash-lite"
}

resource "aws_ssm_parameter" "ai_model_light" {
  name  = "${local.ssm_prefix}/AI_MODEL_LIGHT"
  type  = "String"
  value = "gemini-2.5-flash-lite"
}

resource "aws_ssm_parameter" "gemini_model_extract" {
  name  = "${local.ssm_prefix}/GEMINI_MODEL_EXTRACT"
  type  = "String"
  value = "gemini-2.5-flash-lite"
}

resource "aws_ssm_parameter" "gemini_model_optimize" {
  name  = "${local.ssm_prefix}/GEMINI_MODEL_OPTIMIZE"
  type  = "String"
  value = "gemini-2.5-flash"
}

resource "aws_ssm_parameter" "gemini_model_analysis" {
  name  = "${local.ssm_prefix}/GEMINI_MODEL_ANALYSIS"
  type  = "String"
  value = "gemini-2.5-flash"
}

resource "aws_ssm_parameter" "resume_generation_debug" {
  name  = "${local.ssm_prefix}/RESUME_GENERATION_DEBUG"
  type  = "String"
  value = "false"
}

resource "aws_ssm_parameter" "resume_max_text_length" {
  name  = "${local.ssm_prefix}/RESUME_MAX_TEXT_LENGTH"
  type  = "String"
  value = "20000"
}

# --- PDF / Gotenberg ---

resource "aws_ssm_parameter" "gotenberg_url" {
  name  = "${local.ssm_prefix}/GOTENBERG_URL"
  type  = "String"
  # Gotenberg roda no mesmo docker network; API acessa via nome de serviço
  value = "http://applin-gotenberg:3000"
}

resource "aws_ssm_parameter" "gotenberg_timeout_ms" {
  name  = "${local.ssm_prefix}/GOTENBERG_TIMEOUT_MS"
  type  = "String"
  value = "20000"
}

# --- Billing / Mercado Pago ---

resource "aws_ssm_parameter" "mercado_pago_access_token" {
  name  = "${local.ssm_prefix}/MERCADO_PAGO_ACCESS_TOKEN"
  type  = "SecureString"
  value = "PLACEHOLDER_MERCADO_PAGO_ACCESS_TOKEN"

  lifecycle {
    ignore_changes = [value]
  }
}

resource "aws_ssm_parameter" "billing_webhook_url" {
  name  = "${local.ssm_prefix}/BILLING_WEBHOOK_URL"
  type  = "String"
  value = "PLACEHOLDER_BILLING_WEBHOOK_URL"
}

resource "aws_ssm_parameter" "billing_webhook_secret" {
  name  = "${local.ssm_prefix}/BILLING_WEBHOOK_SECRET"
  type  = "SecureString"
  value = "PLACEHOLDER_BILLING_WEBHOOK_SECRET"

  lifecycle {
    ignore_changes = [value]
  }
}

resource "aws_ssm_parameter" "billing_auto_return" {
  name  = "${local.ssm_prefix}/BILLING_AUTO_RETURN"
  type  = "String"
  value = "auto"
}

resource "aws_ssm_parameter" "billing_micro_saas_price" {
  name  = "${local.ssm_prefix}/BILLING_MICRO_SAAS_PRICE"
  type  = "String"
  value = "9.90"
}

resource "aws_ssm_parameter" "admin_free_coupon" {
  name  = "${local.ssm_prefix}/ADMIN_FREE_COUPON"
  type  = "SecureString"
  value = "PLACEHOLDER_ADMIN_FREE_COUPON"

  lifecycle {
    ignore_changes = [value]
  }
}

# --- Telegram ---

resource "aws_ssm_parameter" "telegram_bot_token" {
  name  = "${local.ssm_prefix}/TELEGRAM_BOT_TOKEN"
  type  = "SecureString"
  value = "PLACEHOLDER_TELEGRAM_BOT_TOKEN"

  lifecycle {
    ignore_changes = [value]
  }
}

resource "aws_ssm_parameter" "telegram_audit_chat_id" {
  name  = "${local.ssm_prefix}/TELEGRAM_AUDIT_CHAT_ID"
  type  = "String"
  value = "PLACEHOLDER_TELEGRAM_AUDIT_CHAT_ID"
}

resource "aws_ssm_parameter" "telegram_alert_bot_token" {
  name  = "${local.ssm_prefix}/TELEGRAM_ALERT_BOT_TOKEN"
  type  = "SecureString"
  value = "PLACEHOLDER_TELEGRAM_ALERT_BOT_TOKEN"

  lifecycle {
    ignore_changes = [value]
  }
}

resource "aws_ssm_parameter" "telegram_alert_chat_id" {
  name  = "${local.ssm_prefix}/TELEGRAM_ALERT_CHAT_ID"
  type  = "String"
  value = "PLACEHOLDER_TELEGRAM_ALERT_CHAT_ID"
}

# --- Cloudflare Tunnel ---

resource "aws_ssm_parameter" "tunnel_token" {
  name  = "${local.ssm_prefix}/TUNNEL_TOKEN"
  type  = "SecureString"
  value = "PLACEHOLDER_TUNNEL_TOKEN"

  lifecycle {
    ignore_changes = [value]
  }
}

# --- Email Campaigns ---

resource "aws_ssm_parameter" "email_recovery_enabled" {
  name  = "${local.ssm_prefix}/EMAIL_RECOVERY_ENABLED"
  type  = "String"
  value = "true"
}

resource "aws_ssm_parameter" "public_resume_access_ttl_ms" {
  name  = "${local.ssm_prefix}/PUBLIC_RESUME_ACCESS_TTL_MS"
  type  = "String"
  value = "604800000"
}

resource "aws_ssm_parameter" "email_recovery_1_delay_ms" {
  name  = "${local.ssm_prefix}/EMAIL_RECOVERY_1_DELAY_MS"
  type  = "String"
  value = "7200000"
}

resource "aws_ssm_parameter" "email_recovery_2_delay_ms" {
  name  = "${local.ssm_prefix}/EMAIL_RECOVERY_2_DELAY_MS"
  type  = "String"
  value = "86400000"
}

resource "aws_ssm_parameter" "email_recovery_3_delay_ms" {
  name  = "${local.ssm_prefix}/EMAIL_RECOVERY_3_DELAY_MS"
  type  = "String"
  value = "172800000"
}

resource "aws_ssm_parameter" "email_recovery_4_delay_ms" {
  name  = "${local.ssm_prefix}/EMAIL_RECOVERY_4_DELAY_MS"
  type  = "String"
  value = "259200000"
}

resource "aws_ssm_parameter" "email_recovery_5_delay_ms" {
  name  = "${local.ssm_prefix}/EMAIL_RECOVERY_5_DELAY_MS"
  type  = "String"
  value = "518400000"
}

resource "aws_ssm_parameter" "email_paid_usage_delay_ms" {
  name  = "${local.ssm_prefix}/EMAIL_PAID_USAGE_DELAY_MS"
  type  = "String"
  value = "7200000"
}

resource "aws_ssm_parameter" "email_paid_feedback_delay_ms" {
  name  = "${local.ssm_prefix}/EMAIL_PAID_FEEDBACK_DELAY_MS"
  type  = "String"
  value = "432000000"
}

resource "aws_ssm_parameter" "email_paid_testimonial_delay_ms" {
  name  = "${local.ssm_prefix}/EMAIL_PAID_TESTIMONIAL_DELAY_MS"
  type  = "String"
  value = "1209600000"
}

resource "aws_ssm_parameter" "email_paid_repurchase_delay_ms" {
  name  = "${local.ssm_prefix}/EMAIL_PAID_REPURCHASE_DELAY_MS"
  type  = "String"
  value = "864000000"
}

resource "aws_ssm_parameter" "email_paid_reactivation_delay_ms" {
  name  = "${local.ssm_prefix}/EMAIL_PAID_REACTIVATION_DELAY_MS"
  type  = "String"
  value = "2592000000"
}

resource "aws_ssm_parameter" "unsubscribe_secret" {
  name  = "${local.ssm_prefix}/UNSUBSCRIBE_SECRET"
  type  = "SecureString"
  value = "PLACEHOLDER_UNSUBSCRIBE_SECRET"

  lifecycle {
    ignore_changes = [value]
  }
}

resource "aws_ssm_parameter" "support_whatsapp_url" {
  name  = "${local.ssm_prefix}/SUPPORT_WHATSAPP_URL"
  type  = "String"
  value = "PLACEHOLDER_SUPPORT_WHATSAPP_URL"
}
