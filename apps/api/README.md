# API Applin — Backend NestJS

Serviço de backend que orquestra o motor de otimização de currículos com IA, geração de PDF/DOCX, processamento de pagamentos (Mercado Pago + Stripe) e entrega automática de arquivos.

---

## Responsabilidades

- **Geração com IA:** Parsing de PDF/DOCX (ou texto bruto) e integração com Google Gemini (`gemini-2.5-flash`) para extração estruturada (`ExtractionAgentService`) e otimização ATS + scoring simultâneo (`OptimizationAgentService`).
- **Shadow Profiles:** Criação automática de perfis anônimos `anon_{email_sanitizado}` no DynamoDB — sem cadastro, sem senha.
- **Renderização:** Preview HTML em tempo real e PDF final via Gotenberg (Chromium headless). DOCX via gerador interno.
- **Checkout:** Criação de preferências no Mercado Pago (Brasil) e sessões no Stripe (internacional). Gateway selecionado pelo campo `billingRegion` do payload.
- **Webhook & Entrega:** Validação de assinatura HMAC-SHA256 (MP) / Stripe signature. Upload S3 (privado, presigned URLs 7 dias). Envio do e-mail de entrega com PDF + DOCX + relatório ATS via Amazon SES.
- **Réguas de E-mail:** Agendamento das réguas de recuperação de paywall (5 e-mails) e pós-venda (5 e-mails) via `EmailCampaignsService`.
- **PLG (Lead Capture):** Captura de leads (`POST /leads/capture`) com envio automático de template DOCX e upsell para o canvas.
- **Monitoramento:** Métricas de sistema (CPU, RAM, uptime), HTTP (p95/p99), AI, billing e Docker via painel `/admin`.
- **Alertas:** 2 bots Telegram — vendas (pagamento aprovado) e alertas (falhas operacionais).

---

## Módulos Principais

| Módulo | Localização | Responsabilidade |
|--------|-------------|-----------------|
| `ResumesModule` | `core/resumes` | Geração, edição pública, shadow profiles, análise ATS |
| `BillingModule` | `core/billing` | MP + Stripe checkout, webhook, entrega, cupom admin |
| `AuthModule` | `core/auth` | JWT admin, guards |
| `EmailCampaignsModule` | `core/email-campaigns` | Agendamento e execução das réguas de e-mail |
| `LeadsModule` | `core/leads` | PLG lead capture + listagem admin |
| `FeedbackModule` | `core/feedback` | Coleta de feedback pós-venda |
| `MonitoringModule` | `core/monitoring` | Métricas sistema + HTTP + AI + Docker |
| `AppConfigModule` | `core/app-config` | Configurações dinâmicas para o frontend |
| `HealthModule` | `core/health` | Health check (`GET /health`) |
| `AiModule` | `infrastructure/ai` | Gateway Gemini (rotação de chaves, fallback) |
| `RendererModule` | `infrastructure/renderer` | PDF (Gotenberg) e DOCX |
| `AwsModule` | `infrastructure/aws` | S3 upload + presigned URLs |
| `MailModule` | `infrastructure/mail` | SES + templates HTML/texto |
| `DynamoDBModule` | `infrastructure/database` | Client DynamoDB injetável |

## Arquitetura de Pastas

O código em `src/` segue três camadas. Além delas, existem somente as declarações
globais em `types/` e os pontos de composição `app.module.ts` e `main.ts`.

```text
src/
├── core/                    # Domínio, casos de uso, controllers e repositórios
│   └── kits/agents/         # Agentes que orquestram materiais do Kit
├── infrastructure/          # Adaptadores de serviços externos
│   ├── ai/                  # Gateway Gemini, extração e otimização
│   ├── aws/s3/              # Upload, download e presign do S3
│   ├── database/            # Configuração e client injetável do DynamoDB
│   ├── mail/templates/      # SES e renderização dos e-mails
│   └── renderer/            # PDF, DOCX e parsing de currículos
├── common/                  # Concerns transversais sem dependência das demais camadas
├── types/                   # Augmentations TypeScript globais
├── app.module.ts            # Composition root do NestJS
└── main.ts                  # Bootstrap HTTP
```

### Regras de dependência

- `core/` contém decisões de negócio. Integrações são consumidas por serviços e
  módulos de `infrastructure/`; agentes de Kit usam exclusivamente o gateway de IA.
- `infrastructure/` configura SDKs e traduz operações externas, sem decidir preços,
  estados ou fluxos de domínio. O módulo de banco exporta apenas `DYNAMO_CLIENT`;
  queries e repositórios específicos permanecem junto ao domínio.
- `common/` contém DTOs compartilhados, filtros, guards, middleware, contexto de
  request, eventos operacionais e utilitários puros. Ele não importa `core/` nem
  `infrastructure/`.
- Templates HTML/texto e detalhes do SES ficam em `infrastructure/mail/`. Módulos
  de domínio chamam métodos semânticos de `MailService` e não constroem HTML.

---

## Endpoints Públicos

### Currículos
| Método | Endpoint | Autenticação | Descrição |
|--------|----------|-------------|-----------|
| POST | `/resumes/public/generate` | Throttle (3/h/IP) | Gera currículo com IA (FormData: file ou rawText + jobDescription + email) |
| GET | `/resumes/public/:id` | `x-resume-edit-token` | Recupera sessão (link de e-mail recovery) |
| PATCH | `/resumes/public/:id` | `x-resume-edit-token` | Edita dados do currículo |
| POST | `/resumes/public/:id/preview-html` | `x-resume-edit-token` | Gera HTML de preview |

### Billing
| Método | Endpoint | Autenticação | Descrição |
|--------|----------|-------------|-----------|
| POST | `/billing/public-checkout` | — | Checkout MP (`billingRegion: 'BR'`) ou Stripe (`billingRegion: 'US'`) |
| GET | `/billing/public-order/:orderId` | — | Status do pedido + URLs de download |
| POST | `/billing/webhook` | HMAC-SHA256 | Webhook Mercado Pago |
| POST | `/billing/stripe-webhook` | Stripe Signature | Webhook Stripe |

### Leads & Outros
| Método | Endpoint | Autenticação | Descrição |
|--------|----------|-------------|-----------|
| POST | `/leads/capture` | Throttle (3/h/IP) | Captura lead PLG (isca digital) |
| GET | `/health` | — | Health check |

### Admin (requer JWT Bearer)
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/auth/admin/login` | Login admin |
| GET | `/admin/transactions` | Lista transações (paginação por cursor) |
| GET | `/admin/candidates` | Lista shadow profiles |
| GET | `/admin/candidates/stats` | Estatísticas de shadow profiles |
| GET | `/admin/monitoring` | Snapshot completo de métricas |
| GET | `/admin/monitoring/ai` | Status do gateway Gemini |
| POST | `/admin/monitoring/ai/diagnostics` | Diagnóstico de chaves Gemini |
| GET | `/admin/notifications/telegram/status` | Status dos bots Telegram |
| POST | `/admin/notifications/telegram/test` | Testa envio Telegram |
| GET | `/admin/notifications/events/recent` | Log de eventos operacionais |
| GET | `/admin/email-campaigns/stats` | Estatísticas de campanhas de e-mail |
| GET | `/leads/admin` | Lista leads capturados |

---

## Executar Localmente

```bash
# Build local com código-fonte (recomendado para desenvolvimento)
docker compose -f ../docker-compose.yml up -d --build

# Verificar logs
docker logs applin-api --tail 50 -f

# Rodar testes
cd apps/api && npm run test

# Lint
cd apps/api && npm run lint
```

Swagger disponível em `http://localhost:3000/api`

---

## Deploy em Produção (VPS)

```bash
# Atualiza imagem do Docker Hub e recria containers
docker compose -f ../../infra/docker/docker-compose.yml pull
docker compose -f ../../infra/docker/docker-compose.yml up -d
```

CI/CD automático via GitHub Actions (`.github/workflows/api-ci.yml`):
- Branch `main` → tag `latest`
- Branch `developer` → tag `dev`

---

## Variáveis de Ambiente Críticas

| Variável | Descrição |
|----------|-----------|
| `GEMINI_API_KEY` / `GEMINI_API_KEY_2` | Chaves Google Gemini (rotação automática) |
| `MERCADO_PAGO_ACCESS_TOKEN` | Token do Mercado Pago |
| `BILLING_WEBHOOK_SECRET` | Secret HMAC-SHA256 para validação do webhook MP |
| `STRIPE_SECRET_KEY` | Secret key do Stripe |
| `STRIPE_WEBHOOK_SECRET` | Secret para validação do webhook Stripe |
| `BILLING_MICRO_SAAS_PRICE` | Preço em BRL (ex: `19.00`) |
| `STRIPE_MICRO_SAAS_PRICE_USD` | Preço em USD (ex: `9.90`) |
| `ADMIN_FREE_COUPON` | Cupom opcional e secreto para bypass administrativo gratuito |
| `JWT_SECRET` | Secret JWT para admin |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD_HASH` | Credenciais do admin |
| `GOTENBERG_URL` | URL interna do Gotenberg (ex: `http://gotenberg:3000`) |
| `AWS_REGION` | Região AWS |
| `PROVIDER_ACCESS_KEY_ID` / `PROVIDER_SECRET_ACCESS_KEY` | Credenciais AWS |
| `S3_BUCKET_NAME` | Nome do bucket S3 privado |
| `MAIL_FROM` | Remetente transacional |
| `MAIL_FROM_MARKETING` | Remetente de marketing/recovery |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | Bot de vendas |
| `TELEGRAM_ALERT_BOT_TOKEN` / `TELEGRAM_ALERT_CHAT_ID` | Bot de alertas |
| `CORS_ORIGINS` | Origens CORS permitidas (vírgula-separadas) |
| `FRONTEND_URL` | URL base do frontend (para URLs de retorno do checkout) |
| `TABLE_RESUMES` / `TABLE_TRANSACTIONS` / `TABLE_CANDIDATE_PROFILES` | Nomes das tabelas DynamoDB |

Consulte `.env.example` para a lista completa.

---

## Documentação

- [`docs/arquitetura-e-produto.md`](../../docs/arquitetura-e-produto.md) — Fluxos, endpoints, shadow profiles, segurança, IA
- [`docs/infraestrutura-e-operacoes.md`](../../docs/infraestrutura-e-operacoes.md) — Docker, CI/CD, monitoramento
- [`AGENTS.md`](../../AGENTS.md) — Instruções técnicas para agentes de IA
