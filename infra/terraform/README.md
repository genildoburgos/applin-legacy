# Infraestrutura AWS — Applin API

## Arquitetura

```
Auto Scaling Group (min=1, max=1)
├── Spot t4g.medium ARM64 (primário ~R$52/mês)
├── Spot t4g.small ARM64 (fallback)
├── Spot t3a.small x86 (fallback cross-arch)
└── On-Demand t4g.small (último recurso ~R$71/mês)

Dentro da EC2:
├── applin-api (NestJS)
├── applin-gotenberg (PDF renderer)
├── applin-cloudflared (Tunnel → expõe API publicamente)
└── applin-docker-proxy (socket proxy)
```

Exposição pública via **Cloudflare Tunnel** (sem portas abertas, sem Load Balancer, sem Elastic IP).

---

## Passo a Passo: Deploy do Zero

### 1. Pré-requisitos

- [AWS CLI](https://docs.aws.amazon.com/cli/latest/userguide/install-cliv2.html) instalada e configurada (`aws configure`)
- [Terraform](https://developer.hashicorp.com/terraform/downloads) >= 1.5.0
- Chave SSH (o conteúdo do `.pub` será usado como variável)
- Conta na AWS com permissões de admin (ou IAM com EC2, ASG, SSM, DynamoDB, S3, IAM)

### 2. Terraform Init

```bash
cd infra/terraform
terraform init
```

Isso baixa o provider AWS e conecta ao backend S3 remoto (state compartilhado).

### 3. Criar arquivo de variáveis

```bash
cat > terraform.tfvars <<'EOF'
environment        = "prod"
ec2_ssh_public_key = "ssh-ed25519 AAAAC3Nza... conteudo-da-sua-chave.pub"
ssh_allowed_cidr   = "SEU.IP.PUBLICO/32"
EOF
```

> Dica: descubra seu IP com `curl ifconfig.me`

### 4. Terraform Apply

Você tem **duas opções** de deploy. Escolha a que preferir:

---

#### Opção A — Apply completo (mais simples, API crashará até preencher SSM)

```bash
terraform plan -var-file=terraform.tfvars    # visualiza o que será criado
terraform apply -var-file=terraform.tfvars   # cria tudo na AWS de uma vez
```

**O que acontece automaticamente:**
- VPC, Subnet, Security Group, IAM Role criados
- ~50 parâmetros SSM criados com valor `PLACEHOLDER_*`
- Launch Templates (ARM64 + x86) criados
- ASG criado → EC2 Spot sobe imediatamente
- EC2 roda `bootstrap.sh.tpl` → instala Docker → lê SSM → `docker compose up`

**⚠️ A API vai crashar neste momento** porque os SSM ainda têm valores PLACEHOLDER.
Isso é esperado — siga para o passo 5, preencha os valores, e depois termine a instância para forçar um novo bootstrap com valores corretos.

---

#### Opção B — Apply em duas fases (API já sobe funcionando)

Cria **primeiro** apenas os parâmetros SSM e as tabelas DynamoDB/S3 (sem subir EC2):

```bash
# Fase 1: Cria somente SSM + DynamoDB + S3
terraform apply -var-file=terraform.tfvars \
  -target=module.ssm \
  -target=aws_ssm_parameter.node_env \
  -target=aws_ssm_parameter.port \
  -target=aws_ssm_parameter.cors_origins \
  -target=aws_ssm_parameter.frontend_url \
  -target=aws_ssm_parameter.jwt_secret \
  -target=aws_ssm_parameter.jwt_expires_in \
  -target=aws_ssm_parameter.admin_username \
  -target=aws_ssm_parameter.admin_password_hash \
  -target=aws_ssm_parameter.resend_api_key \
  -target=aws_ssm_parameter.mail_from \
  -target=aws_ssm_parameter.aws_region \
  -target=aws_ssm_parameter.provider_bucket \
  -target=aws_ssm_parameter.table_resumes \
  -target=aws_ssm_parameter.table_resume_analyses \
  -target=aws_ssm_parameter.table_transactions \
  -target=aws_ssm_parameter.table_candidate_profiles \
  -target=aws_ssm_parameter.table_global_metrics \
  -target=aws_ssm_parameter.table_email_campaigns \
  -target=aws_ssm_parameter.table_leads \
  -target=aws_ssm_parameter.gemini_api_keys \
  -target=aws_ssm_parameter.ai_model_primary \
  -target=aws_ssm_parameter.ai_model_medium \
  -target=aws_ssm_parameter.ai_model_light \
  -target=aws_ssm_parameter.gemini_model_extract \
  -target=aws_ssm_parameter.gemini_model_optimize \
  -target=aws_ssm_parameter.gemini_model_analysis \
  -target=aws_ssm_parameter.resume_generation_debug \
  -target=aws_ssm_parameter.resume_max_text_length \
  -target=aws_ssm_parameter.gotenberg_url \
  -target=aws_ssm_parameter.gotenberg_timeout_ms \
  -target=aws_ssm_parameter.mercado_pago_access_token \
  -target=aws_ssm_parameter.billing_webhook_url \
  -target=aws_ssm_parameter.billing_webhook_secret \
  -target=aws_ssm_parameter.billing_auto_return \
  -target=aws_ssm_parameter.billing_micro_saas_price \
  -target=aws_ssm_parameter.admin_free_coupon \
  -target=aws_ssm_parameter.telegram_bot_token \
  -target=aws_ssm_parameter.telegram_audit_chat_id \
  -target=aws_ssm_parameter.telegram_alert_bot_token \
  -target=aws_ssm_parameter.telegram_alert_chat_id \
  -target=aws_ssm_parameter.tunnel_token \
  -target=aws_ssm_parameter.email_recovery_enabled \
  -target=aws_ssm_parameter.public_resume_access_ttl_ms \
  -target=aws_ssm_parameter.email_recovery_1_delay_ms \
  -target=aws_ssm_parameter.email_recovery_2_delay_ms \
  -target=aws_ssm_parameter.email_recovery_3_delay_ms \
  -target=aws_ssm_parameter.email_recovery_4_delay_ms \
  -target=aws_ssm_parameter.email_recovery_5_delay_ms \
  -target=aws_ssm_parameter.email_paid_usage_delay_ms \
  -target=aws_ssm_parameter.email_paid_feedback_delay_ms \
  -target=aws_ssm_parameter.email_paid_testimonial_delay_ms \
  -target=aws_ssm_parameter.email_paid_repurchase_delay_ms \
  -target=aws_ssm_parameter.email_paid_reactivation_delay_ms \
  -target=aws_ssm_parameter.unsubscribe_secret \
  -target=aws_ssm_parameter.support_whatsapp_url \
  -target=aws_dynamodb_table.resumes \
  -target=aws_dynamodb_table.resume_analyses \
  -target=aws_dynamodb_table.transactions \
  -target=aws_dynamodb_table.candidate_profiles \
  -target=aws_dynamodb_table.global_metrics \
  -target=aws_dynamodb_table.email_campaigns \
  -target=aws_dynamodb_table.leads \
  -target=aws_s3_bucket.cv_bucket
```

Agora vá ao **Console AWS → Parameter Store** e preencha todos os `PLACEHOLDER_*` com valores reais.

```bash
# Fase 2: Cria o restante (VPC, ASG, EC2) — agora SSM já tem valores corretos
terraform apply -var-file=terraform.tfvars
```

**Resultado:** A EC2 sobe, lê o SSM com valores reais, e a API funciona de primeira sem crash loop.

> **Dica:** A Opção B é mais trabalhosa no comando mas garante zero downtime/crash.
> Na prática, a Opção A é mais rápida — basta preencher o SSM e terminar a instância.

---

### 5. Preencher os Secrets no SSM (Console AWS)

1. Acesse: **AWS Console → Systems Manager → Parameter Store**
2. Filtre por prefixo: `/applin/prod/`
3. Edite cada parâmetro com valor `PLACEHOLDER_*` e cole o valor real

**Parâmetros SecureString que PRECISAM ser preenchidos:**

| Parâmetro | Onde encontrar o valor |
|-----------|----------------------|
| `JWT_SECRET` | Gere um: `openssl rand -base64 32` |
| `ADMIN_USERNAME` | Seu username de admin |
| `ADMIN_PASSWORD_HASH` | Hash bcrypt da senha |
| `RESEND_API_KEY` | Dashboard do Resend |
| `GEMINI_API_KEYS` | Google AI Studio |
| `MERCADO_PAGO_ACCESS_TOKEN` | Painel Mercado Pago |
| `BILLING_WEBHOOK_SECRET` | Painel Mercado Pago → Webhooks |
| `TELEGRAM_BOT_TOKEN` | @BotFather no Telegram |
| `TELEGRAM_ALERT_BOT_TOKEN` | @BotFather no Telegram |
| `TUNNEL_TOKEN` | Cloudflare Zero Trust → Tunnels |
| `ADMIN_FREE_COUPON` | Defina um código de cupom |
| `UNSUBSCRIBE_SECRET` | Gere um: `openssl rand -base64 32` |

**Parâmetros String que precisam de valor real:**

| Parâmetro | Exemplo |
|-----------|---------|
| `CORS_ORIGINS` | `https://seudominio.com` |
| `FRONTEND_URL` | `https://seudominio.com` |
| `MAIL_FROM` | `Applin <no-reply@seudominio.com>` |
| `BILLING_WEBHOOK_URL` | `https://api.seudominio.com/billing/webhook` |
| `TELEGRAM_AUDIT_CHAT_ID` | `-100XXXXXXXXXX` |
| `TELEGRAM_ALERT_CHAT_ID` | `-100XXXXXXXXXX` |
| `SUPPORT_WHATSAPP_URL` | `https://wa.me/55XXXXXXXXXXX` |

### 6. Reiniciar a instância para aplicar os novos valores

**Opção A — Via console AWS:**
1. EC2 → Instances → selecione a instância → Actions → Terminate
2. O ASG detecta e sobe nova instância em ~6 min com valores corretos

**Opção B — Via SSH:**
```bash
# Descobre IP atual
INSTANCE_IP=$(aws ec2 describe-instances \
  --filters "Name=tag:aws:autoscaling:groupName,Values=applin-asg-api-prod" \
            "Name=instance-state-name,Values=running" \
  --query "Reservations[0].Instances[0].PublicIpAddress" \
  --output text --region us-east-2)

# Conecta
ssh -i ~/.ssh/sua-chave ec2-user@$INSTANCE_IP

# Dentro da instância: regenera .env e reinicia
# (copia o step 5 do bootstrap manualmente ou simplesmente:)
sudo reboot
```

### 7. Verificação

```bash
# SSH na instância
ssh -i ~/.ssh/sua-chave ec2-user@$INSTANCE_IP

# Verificar containers
docker ps
# Esperado: 4 containers "Up"

# Verificar swap
free -h
# Esperado: Swap: 2.0Gi

# Teste local
curl http://127.0.0.1:3000/api
# Esperado: HTTP 200

# Teste público (após Tunnel conectar)
curl https://api.seudominio.com/api
# Esperado: HTTP 200
```

---

## Operação do Dia a Dia

### Atualizar a API (após push no main)

```bash
ssh -i ~/.ssh/sua-chave ec2-user@$INSTANCE_IP
applin-update
```

Ou simplesmente espere — se a instância Spot for trocada, a nova já sobe com `latest`.

### Alterar um secret

1. Console AWS → Parameter Store → edite o parâmetro
2. Na EC2: `applin-update` (ou termine a instância para forçar novo bootstrap)

### SSH dinâmico (IP muda com troca de Spot)

```bash
ssh -i ~/.ssh/sua-chave ec2-user@$(aws ec2 describe-instances \
  --filters "Name=tag:aws:autoscaling:groupName,Values=applin-asg-api-prod" \
            "Name=instance-state-name,Values=running" \
  --query "Reservations[0].Instances[0].PublicIpAddress" \
  --output text --region us-east-2)
```

---

## Comportamento de Auto-Healing

| Evento | O que acontece | Downtime |
|--------|---------------|----------|
| Instância Spot retomada pela AWS | ASG sobe nova Spot de outro pool | ~6 min |
| Nenhum Spot disponível | ASG sobe On-Demand t4g.small | ~6 min |
| Instância falha (crash do SO) | Health check falha → ASG substitui | ~8 min |
| Você termina manualmente | ASG sobe nova instância | ~6 min |

**O Cloudflare Tunnel reconecta sozinho** (conexão outbound, não depende de IP fixo).

---

## Custos Estimados

| Recurso | Spot (normal) | On-Demand (fallback) |
|---------|---------------|---------------------|
| EC2 t4g.medium | ~R$ 52/mês | — |
| EC2 t4g.small | — | ~R$ 71/mês |
| EBS gp3 30 GB | ~R$ 14 | ~R$ 14 |
| DynamoDB On-Demand | ~R$ 3 | ~R$ 3 |
| S3 | ~R$ 4 | ~R$ 4 |
| SSM Parameter Store | R$ 0 | R$ 0 |
| **Total** | **~R$ 73** | **~R$ 92** |

---

## Estrutura dos Arquivos Terraform

| Arquivo | Responsabilidade |
|---------|-----------------|
| `main.tf` | Backend S3 + provider version |
| `providers.tf` | Configuração do provider AWS |
| `variables.tf` | Variáveis de input (região, tipos de instância, SSH) |
| `ec2.tf` | VPC, Subnet, SG, IAM, Launch Templates, ASG |
| `dynamodb.tf` | 7 tabelas DynamoDB On-Demand |
| `s3.tf` | Bucket privado para CVs |
| `ssm.tf` | ~50 parâmetros SSM (secrets + config) |
| `outputs.tf` | Outputs úteis (ASG name, SSH command, etc.) |
| `bootstrap.sh.tpl` | Script de inicialização da EC2 |
