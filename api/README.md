# API Applin — Backend NestJS

Serviço de backend que orquestra o motor de otimização de currículos com IA, geração de PDF/DOCX, processamento de pagamentos (Mercado Pago) e entrega automática de arquivos.

---

## Responsabilidades

- **Geração com IA:** Parsing de PDF/DOCX (ou texto bruto) e integração com Google Gemini (`gemini-2.5-flash`) para extração estruturada (`ExtractionAgentService`) e otimização ATS + scoring simultâneo (`OptimizationAgentService`).
- **Entrega sem conta:** O comprador não precisa criar conta nem usar o aplicativo; a identificação operacional fica no pedido e no e-mail.
- **Renderização:** Preview HTML em tempo real e PDF final via Gotenberg (Chromium headless). DOCX via gerador interno.
- **Checkout:** Criação de preferências no Mercado Pago.
- **Webhook & Entrega:** Validação de assinatura HMAC-SHA256 (MP). Geração dos materiais, upload no prefixo `kits/` e envio de links S3 permanentes por Amazon SES.
- **PLG (Lead Capture):** Captura de leads (`POST /leads/capture`) com envio automático de template DOCX e upsell para o canvas.
- **Monitoramento:** Métricas de sistema (CPU, RAM, uptime), HTTP (p95/p99), AI, billing e Docker via painel `/admin`.
- **Alertas:** 2 bots Telegram — vendas (pagamento aprovado) e alertas (falhas operacionais).

---

## Módulos Principais

| Módulo | Localização | Responsabilidade |
|--------|-------------|-----------------|
| `ResumesModule` | `core/resumes` | Geração, edição pública e análise ATS |
| `BillingModule` | `core/billing` | MP checkout, webhook, entrega, cupom admin |
| `AuthModule` | `core/auth` | JWT admin, guards |
| `LeadsModule` | `core/leads` | PLG lead capture + listagem admin |
| `MonitoringModule` | `core/monitoring` | Métricas sistema + HTTP + AI + Docker |
| `ConfigModule` | `core/config` | Configurações públicas para o frontend |
| `HealthModule` | `core/health` | Health check (`GET /health`) |
| `AiModule` | `infrastructure/ai` | Gateway Gemini (rotação de chaves, fallback) |
| `RendererModule` | `infrastructure/renderer` | PDF (Gotenberg) e DOCX |
| `AwsModule` | `infrastructure/aws` | S3 upload + URLs permanentes de entrega |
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
| POST | `/kits/public/resumes` | Throttle (3/h/IP) | Cria snapshot ATS para o novo fluxo de Kit |
| GET | `/resumes/public/:id` | `x-resume-edit-token` | Recupera sessão |
| PATCH | `/resumes/public/:id` | `x-resume-edit-token` | Edita dados do currículo |
| POST | `/resumes/public/:id/preview-html` | `x-resume-edit-token` | Gera HTML de preview |

### Billing

O fluxo público atual é orientado a checkout, consulta de status e entrega por e-mail.
| Método | Endpoint | Autenticação | Descrição |
|--------|----------|-------------|-----------|
| POST | `/billing/public-checkout` | — | Checkout MP; `publicEditToken` legado é opcional no fluxo de Kit |
| GET | `/billing/orders/:orderId` | — | Status operacional do pedido; materiais são enviados por e-mail |
| POST | `/billing/webhook` | HMAC-SHA256 | Webhook Mercado Pago |

No ambiente de teste do Mercado Pago, pagamentos criados com credenciais de teste
não disparam Webhooks automaticamente. Use Webhooks > Simular notificação,
selecione a URL de teste, o evento Pagamentos e informe o ID de um pagamento de
teste. O processamento da inbox ocorre de forma assíncrona.

### Leads & Outros
| Método | Endpoint | Autenticação | Descrição |
|--------|----------|-------------|-----------|
| POST | `/leads/capture` | Throttle (3/h/IP) | Captura lead PLG (isca digital) |
| GET | `/health` | — | Health check |

---

## Executar Localmente

O Compose usa o `.env` da raiz do repositório. As variáveis `NEXT_PUBLIC_*` do
frontend são aplicadas durante o build da imagem.

```bash
# Build local com código-fonte (recomendado para desenvolvimento)
docker compose -f ../docker-compose-dev.yml up -d --build

# Verificar logs
docker compose -f ../docker-compose-dev.yml logs -f api

# Rodar testes
cd api && npm run test

# Lint
cd api && npm run lint
```

Swagger disponível em `http://localhost:3000/api`

---

## Deploy em Produção (VPS)

```bash
# A API é implantada pelo workflow api-ci.yml no gb-core-platform.
cd /opt/gb-core-platform
docker compose --env-file deploy/env/platform.env --env-file deploy/env/applin-api.env --env-file deploy/env/images.env \
  -f deploy/compose/applin-api.yml pull gb-core-api
docker compose --env-file deploy/env/platform.env --env-file deploy/env/applin-api.env --env-file deploy/env/images.env \
  -f deploy/compose/applin-api.yml up -d --no-deps --wait gb-core-api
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
| `ADMIN_FREE_COUPON` | Cupom opcional e secreto para bypass administrativo gratuito |
| `GOTENBERG_URL` | URL interna do Gotenberg (ex: `http://gotenberg:3000`) |
| `AWS_REGION` | Região AWS |
| `PROVIDER_ACCESS_KEY_ID` / `PROVIDER_SECRET_ACCESS_KEY` | Credenciais AWS |
| `S3_BUCKET_NAME` | Nome do bucket S3; somente `kits/*` é público para links permanentes |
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
