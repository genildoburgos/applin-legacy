# Applin API - Referencia de Endpoints

> Base URL (dev): `http://localhost:3000`  
> Swagger UI (dev): `http://localhost:3000/api`  
> Versao de referencia desta documentacao: `2026-05-15`  
> Auth padrao: Bearer JWT nos endpoints protegidos (`Authorization: Bearer <token>`)

Este documento descreve os contratos atuais da API do Applin no modelo de creditos com TTL.

---

## Sumario

| Modulo | Endpoints |
|---|---:|
| App | 1 |
| Health | 2 |
| Auth | 9 |
| Users | 4 |
| Billing | 3 |
| Candidate Profile | 2 |
| Resumes | 10 |
| Dashboard | 1 |
| Admin Notifications | 2 |
| **Total** | **34** |

---

## Convencoes Gerais

- Formato padrao: `application/json`, exceto upload multipart.
- Endpoints protegidos exigem JWT valido.
- Ownership e obrigatoria para leitura, edicao, preview, renderizacao e exclusao de curriculos.
- O backend e autoridade final para `credits`, `creditsExpiry` e ownership.
- O produto nao usa mais tiers `FREE/CLASSIC/ELITE` para liberar templates.
- Todos os usuarios autenticados podem usar experiencia premium quando possuem creditos ativos.

---

## Auth

### `POST /auth/login`
Autentica com email/senha e retorna sessao enriquecida.

| Campo | Valor |
|---|---|
| Auth | Publica |
| Rate limit | 8 req / 60s |

**Body (exemplo):**
```json
{
  "email": "usuario@email.com",
  "senha": "minhaSenha"
}
```

**Resposta 201 (exemplo):**
```json
{
  "access_token": "jwt",
  "user": {
    "id": "user_123",
    "email": "usuario@email.com",
    "nome": "Usuario",
    "role": "USER",
    "isEmailConfirmed": true
  },
  "credits": 3,
  "creditsExpiry": "2026-05-06T12:00:00.000Z"
}
```

**Respostas:** `201`, `401`

---

### `POST /auth/forgot-password`
Solicita recuperacao de senha.

| Campo | Valor |
|---|---|
| Auth | Publica |
| Rate limit | 5 req / 60s |

**Respostas:** `201`

---

### `POST /auth/reset-password`
Redefine senha local via token.

| Campo | Valor |
|---|---|
| Auth | Publica |

**Respostas:** `201`, `400`, `401`

---

### `POST /auth/confirm-email`
Confirma email com codigo.

| Campo | Valor |
|---|---|
| Auth | Publica |
| Rate limit | 8 req / 60s |

**Respostas:** `201`, `400`

---

### `POST /auth/resend-confirmation`
Reenvia codigo de confirmacao.

| Campo | Valor |
|---|---|
| Auth | Publica |
| Rate limit | 5 req / 60s |

**Respostas:** `201`

---

### `GET /auth/google`
Inicia OAuth Google.

### `GET /auth/google/callback`
Callback OAuth Google (define cookie e redireciona com token).

---

### `GET /auth/me`
Retorna usuario autenticado com snapshot de creditos.

**Resposta 200 (exemplo):**
```json
{
  "id": "user_123",
  "email": "usuario@email.com",
  "nome": "Usuario",
  "role": "USER",
  "isEmailConfirmed": true,
  "credits": 3,
  "creditsExpiry": "2026-05-06T12:00:00.000Z"
}
```

**Respostas:** `200`, `401`

---

### `POST /auth/logout`
Processa logout (com ou sem cookie de sessao).

**Respostas:** `204`, `401`

---

## App

### `GET /app/config`
Retorna configuracoes publicas para frontend.

| Campo | Valor |
|---|---|
| Auth | Publica |

**Resposta 200 (exemplo):**
```json
{
  "supportUrl": null,
  "billingPackages": {
    "pack_trial": {
      "title": "Aplicacao Unica",
      "credits": 1,
      "price": 9.9
    },
    "pack_popular": {
      "title": "Mais Escolhido (3 Curriculos Adaptados)",
      "credits": 3,
      "price": 19.9
    },
    "pack_elite": {
      "title": "Melhor para Candidaturas (5 Curriculos Adaptados)",
      "credits": 5,
      "price": 29.9
    }
  }
}
```

Observacoes:
- `supportUrl` so vem preenchido quando ha token JWT valido no request.
- `billingPackages` vem de `BILLING_PACKAGES_JSON`.

---

## Health

### `GET /health`
Health check publico da aplicacao e DynamoDB.

### `GET /health/ai`
Diagnostico de conectividade AI por chave/modelo.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |
| Query | `operation=extract|optimize` (opcional) |

---

## Users

### `POST /users`
Cria usuario. Pode exigir `adminToken` quando cadastro publico estiver desativado.

| Campo | Valor |
|---|---|
| Auth | Publica |
| Rate limit | 5 req / 60s |

Observacoes:
- Novo usuario inicia com `credits: 3`.
- Novo usuario inicia com `creditsExpiry = now + 7 dias`.

---

### `GET /users/me/credits`
Retorna saldo e validade dos creditos.

**Resposta 200 (exemplo):**
```json
{
  "credits": 5,
  "creditsExpiry": "2026-05-29T10:30:00.000Z"
}
```

**Respostas:** `200`, `401`, `404`

---

### `PATCH /users/me`
Atualiza dados do usuario autenticado.

**Respostas:** `200`, `400`, `401`, `409`

---

### `GET /users`
Lista usuarios (admin).

**Respostas:** `200`, `401`, `403`

---

## Candidate Profile

### `GET /candidate-profile`
Retorna perfil base do usuario (ou `null` se nao existir).

### `PATCH /candidate-profile`
Cria/atualiza perfil base do usuario.

---

## Resumes

### `POST /resumes`
Cria variante manual (sem IA).

### `GET /resumes`
Lista curriculos do usuario.

### `GET /resumes/:id`
Retorna curriculo por id (com ownership).

### `PATCH /resumes/:id`
Atualiza curriculo e invalida PDF anterior.

### `DELETE /resumes/:id`
Remove curriculo.

### `POST /resumes/generate`
Gera curriculo ATS a partir de profile/resumeData.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |
| Rate limit | 5 req / 60s |

Observacoes:
- Consome `1` credito por geracao.
- Se falhar apos consumo, executa refund.
- `targetLanguage`: `pt | en | es`.

---

### `POST /resumes/generate-from-file`
Fluxo unico: arquivo/texto -> extracao -> otimizacao -> persistencia.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |
| Content-Type | `multipart/form-data` |
| Rate limit | 5 req / 60s |

Campos:
- `file` (PDF/DOCX, ate 5MB) ou `rawText`
- `jobDescription` (obrigatorio)
- `targetLanguage` (`pt|en|es`)

Observacoes:
- Consome `1` credito por execucao.
- Se falhar apos consumo, executa refund.

---

### `POST /resumes/:id/preview-html`
Gera HTML fiel ao pipeline do PDF (com override opcional de `resumeData`).

### `POST /resumes/:id/pdf`
Gera/reaproveita PDF final.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |
| Rate limit | 5 req / 60s |

Observacoes:
- `templateId` deve estar entre templates suportados.
- Nao existe bloqueio por tier de conta.

### `GET /resumes/:id/download-url`
Retorna URL assinada de download.

| Campo | Valor |
|---|---|
| Query opcional | `expiresInSeconds` (60..3600) |

---

## Billing

### `GET /billing/history`
Retorna historico paginado de compras do usuario.

Campos de item:
- `paymentId`, `provider`, `status`, `credits`, `packageId`, `packageTitle`, `createdAt`, `updatedAt`
- `packageId` e `packageTitle` podem ser `null`

### `POST /billing/checkout`
Cria preferencia de pagamento para pacote de creditos.

Body:
```json
{
  "packageId": "pack_popular"
}
```

### `POST /billing/webhook`
Webhook publico do gateway.

Regras atuais:
- Exige segredo valido (`BILLING_WEBHOOK_SECRET`) por query `secret` ou header `x-webhook-secret`.
- Processa apenas eventos `payment` aprovados.
- Idempotencia por `paymentId` na tabela de transacoes.
- Credita e atualiza transacao em operacao atomica.
- Extensao de validade: `newExpiry = max(now, creditsExpiryAtual) + 30 dias`.

---

## Dashboard

### `GET /dashboard`
Retorna dados agregados (perfil + curriculos) para o usuario autenticado.

---

## Admin Notifications

### `GET /admin/notifications/telegram/status`
Retorna diagnostico seguro da integracao Telegram (admin only).

Campos de resposta:
- `enabled`
- `tokenConfigured`
- `chatIdConfigured`

Regras:
- JWT obrigatorio.
- Usuario com role `ADMIN`.

### `POST /admin/notifications/telegram/test`
Dispara uma mensagem de teste no Telegram usando `TELEGRAM_AUDIT_CHAT_ID` (admin only).

Regras:
- JWT obrigatorio.
- Usuario com role `ADMIN`.
- Rate limit reduzido para evitar ruido.
- Se `TELEGRAM_BOT_TOKEN` ou `TELEGRAM_AUDIT_CHAT_ID` nao estiver configurado, retorna erro de configuracao controlado.

---

## Notas de Integracao Frontend

- Use `credits` + `creditsExpiry` como fonte de estado de monetizacao.
- Nao existe mais `accountPlan` no contrato da API.
- Carregue os pacotes dinamicamente via `GET /app/config`.
- Para gerar/exportar:
  1. Validar saldo atual (`GET /users/me/credits`).
  2. Persistir edicoes (`PATCH /resumes/:id`) quando aplicavel.
  3. Gerar PDF (`POST /resumes/:id/pdf`).
  4. Buscar URL final (`GET /resumes/:id/download-url`).
