# Applin API — Referencia de Endpoints

> **Base URL (dev):** `http://localhost:3000`  
> **Swagger UI (dev):** `http://localhost:3000/api`  
> **Versao:** 1.0  
> **Auth padrao:** Bearer JWT nos endpoints protegidos (`Authorization: Bearer <token>`)

---

## Sumario

| Modulo | Endpoints |
|---|---|
| [App](#-app) | 1 |
| [Health](#-health) | 1 |
| [Auth](#-auth) | 7 |
| [Users](#-users) | 4 |
| [Billing](#-billing) | 3 |
| [Candidate Profile](#-candidate-profile) | 2 |
| [Resumes](#-resumes) | 8 |
| [Renderer](#-renderer) | 2 |
| [Dashboard](#-dashboard) | 1 |
| **Total** | **29** |

---

## 🔐 Auth

### `POST /auth/login`
Autentica com e-mail/senha e retorna JWT.

| | |
|---|---|
| **Auth** | Publica |
| **Rate limit** | 8 req / 60s |

**Body (exemplo):**
```json
{
  "email": "usuario@email.com",
  "senha": "minhaSenha"
}
```

**Respostas:** `201`, `401`

---

### `POST /auth/forgot-password`
Recebe um e-mail e, quando elegível, dispara um e-mail transacional de recuperação.

| | |
|---|---|
| **Auth** | Publica |
| **Rate limit** | 5 req / 60s |

**Body (exemplo):**
```json
{
  "email": "usuario@email.com"
}
```

**Resposta 201 (exemplo):**
```json
{
  "message": "Se o e-mail existir, enviaremos instruções de recuperação."
}
```

**Respostas:** `201`

---

### `POST /auth/reset-password`
Recebe o token de recuperação e a nova senha local.

| | |
|---|---|
| **Auth** | Publica |

**Body (exemplo):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "novaSenha": "novaSenha123"
}
```

**Resposta 201 (exemplo):**
```json
{
  "message": "Senha redefinida com sucesso."
}
```

**Respostas:** `201`, `400`, `401`

---

### `GET /auth/google`
Inicia login OAuth com Google.

| | |
|---|---|
| **Auth** | Publica (GoogleAuthGuard) |

---

### `GET /auth/google/callback`
Callback do OAuth Google; ao fim, redireciona para o front com token.

| | |
|---|---|
| **Auth** | Publica (GoogleAuthGuard) |

---

### `GET /auth/me`
Retorna usuario autenticado atual.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Respostas:** `200`, `401`

---

### `POST /auth/logout`
Invalida a sessao atual.

| | |
|---|---|
| **Auth** | JWT obrigatorio (`JwtAuthGuard`) |

Comportamento:
- Se houver sessao via cookie HttpOnly, o backend limpa o cookie via `Set-Cookie` (expiracao/clear).
- Se o fluxo for Bearer JWT (LocalStorage), retorna apenas `204`; a remocao do token e feita no frontend.

**Respostas:** `204`, `401`

---

## ⚙️ App

### `GET /app/config`
Retorna configuracoes publicas remotas para suporte e precificacao no frontend.

| | |
|---|---|
| **Auth** | Publica |

**Resposta 200 (exemplo):**
```json
{
  "supportUrl": null,
  "billingPackages": {
    "pack_popular": { "title": "3 Currículos Otimizados", "credits": 3, "price": 19 },
    "pack_elite": { "title": "10 Currículos Otimizados Premium", "credits": 10, "price": 79 }
  }
}
```

Campos de origem:
- `supportUrl` -> `SUPPORT_WHATSAPP_URL`
- `billingPackages` -> parse de `BILLING_PACKAGES_JSON`

Observação:
- `supportUrl` só é retornado quando o usuário autenticado tem `accountPlan: 'ELITE'` (token Bearer válido). Caso contrário, vem como `null`.

**Respostas:** `200`, `500`

---

## ❤️ Health

### `GET /health`
Health check publico para monitoramento do servidor e conectividade com DynamoDB.

| | |
|---|---|
| **Auth** | Publica |

**Resposta 200 (exemplo):**
```json
{
  "status": "ok",
  "timestamp": "2026-04-14T15:20:00.000Z",
  "version": "0.1.0",
  "dynamodb": {
    "status": "up",
    "latencyMs": 11
  },
  "cached": false
}
```

Observacoes:
- Usa cache em memoria por curto periodo para reduzir carga no servidor caseiro.
- Verifica conectividade com DynamoDB via operacao leve.

**Respostas:** `200`

---

## 👤 Users

### `POST /users`
Cria usuario. Pode exigir `adminToken` quando cadastro publico estiver desativado.

| | |
|---|---|
| **Auth** | Publica |
| **Rate limit** | 5 req / 60s |

**Body (exemplo):**
```json
{
  "nome": "Joao Silva",
  "email": "joao@email.com",
  "senha": "senhaForte",
  "adminToken": "opcional"
}
```

**Respostas:** `201`, `403`, `409`

> Novo usuario inicia com `credits: 1`.

---

### `GET /users/me/credits`
Retorna saldo de creditos do usuario autenticado.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Resposta 200 (exemplo):**
```json
{ 
  "credits": 5,
  "accountPlan": "FREE"
}
```

**Respostas:** `200`, `401`, `404`

---

### `PATCH /users/me`
Atualiza dados do proprio usuario (nome, e-mail, senha).

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Body (campos opcionais):**
```json
{
  "nome": "Novo Nome",
  "email": "novo@email.com",
  "senhaAtual": "senhaAtual",
  "novaSenha": "novaSenha"
}
```

**Respostas:** `200`, `400`, `401`, `409`

---

### `GET /users`
Lista usuarios (somente admin).

| | |
|---|---|
| **Auth** | JWT + role `ADMIN` |

**Query params:**
- `limit` (1..50, padrao 25)
- `cursor` (paginacao)

**Respostas:** `200`, `401`, `403`

---

## 💳 Billing

### `GET /billing/history`
Lista o histórico de compras de créditos do usuário autenticado.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Query params:**
- `limit` (1..50, padrao 20)
- `cursor` (paginacao por `paymentId`)

**Resposta 200 (exemplo):**
```json
{
  "items": [
    {
      "paymentId": "pay_123456789",
      "provider": "mercado_pago",
      "status": "APPROVED_CREDITED",
      "credits": 3,
      "packageId": "pack_popular",
      "packageTitle": "3 Currículos Otimizados",
      "createdAt": 1713312000000,
      "updatedAt": 1713312065000
    }
  ],
  "nextCursor": null
}
```

**Respostas:** `200`, `401`

---

### `POST /billing/checkout`
Cria preferencia de pagamento no Mercado Pago.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Body (exemplo):**
```json
{ "packageId": "pack_popular" }
```

**Resposta 201 (exemplo):**
```json
{
  "initPoint": "https://www.mercadopago.com.br/checkout/...",
  "preferenceId": "..."
}
```

**Respostas:** `201`, `400`

---

### `POST /billing/webhook`
Webhook publico do Mercado Pago para creditar saldo apos pagamento aprovado.

| | |
|---|---|
| **Auth** | Publica |
| **Headers** | `x-request-id` opcional |

**Body (exemplo MP):**
```json
{
  "type": "payment",
  "data": { "id": "mp_payment_id" }
}
```

**Resposta 200 (exemplo):**
```json
{ "received": true, "credited": true }
```

> Possui idempotencia para ignorar eventos duplicados (`duplicate: true`).

---

## 📄 Candidate Profile

### `GET /candidate-profile`
Retorna perfil base do usuario autenticado.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Respostas:** `200`, `401`

---

### `PATCH /candidate-profile`
Atualiza parcialmente o perfil do candidato (revisao manual).

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Body:** `UpsertCandidateProfileDto`

**Respostas:** `200`, `401`

---

## 📝 Resumes

### `POST /resumes`
Cria variante manual (sem IA) para o usuário autenticado. O perfil é inferido pelo JWT.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Body:** `CreateResumeDto`

**Respostas:** `201`, `401`

---

### `GET /resumes`
Lista resumes do usuário autenticado.

| | |
|---|---|
| **Auth** | JWT obrigatorio |
| **Query** | `limit` opcional, padrão `20`, máximo `50` |

**Respostas:** `200`, `401`

---

### `GET /resumes/:id`
Retorna resume por ID.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Respostas:** `200`, `403`, `404`

---

### `PATCH /resumes/:id`
Atualiza resume existente.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Body:** `UpdateResumeDto`

**Respostas:** `200`, `403`, `404`

---

### `DELETE /resumes/:id`
Remove um resume do dashboard com validacao de ownership do usuario autenticado.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Respostas:** `204`, `403`, `404`

---

### `POST /resumes/generate`
Gera variante ATS com IA. Consome 1 credito.

| | |
|---|---|
| **Auth** | JWT obrigatorio |
| **Headers** | `x-request-id` opcional |
| **Rate limit** | `3 req / 60s` por usuário/IP |

**Body (exemplo):**
```json
{
  "candidateId": "uuid",
  "jobDescription": "Descricao da vaga...",
  "targetLanguage": "pt"
}
```

**Respostas:** `201`, `400`, `402`, `403`, `404`

---

### `POST /resumes/generate-from-file`
Fluxo unificado: recebe arquivo/texto, extrai dados via IA, atualiza `candidate_profile`, otimiza para ATS e cria resume. Consome 1 credito.

| | |
|---|---|
| **Auth** | JWT obrigatorio |
| **Headers** | `x-request-id` opcional |
| **Content-Type** | `multipart/form-data` |
| **Body** | `file` (PDF/DOCX, opcional), `rawText` (opcional), `jobDescription` (obrigatorio), `targetLanguage` (`pt\|en\|es`, obrigatorio) |

**Respostas:** `201`, `400`, `401`, `403`, `404`

---

## 🖨️ Renderer

### `POST /renderer/resume/:id/pdf`
Gera (ou reaproveita) o PDF persistido no S3 para o resume informado.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Body (exemplo):**
```json
{
  "templateId": "harvard"
}
```

**Response (exemplo):**
```json
{
  "resumeId": "resume-123",
  "status": "ready",
  "wasReused": false,
  "templateId": "harvard",
  "version": "3"
}
```

Observacao:
- regras por plano (`accountPlan`) no renderer:
- `FREE`: apenas `minimalist`.
- `CLASSIC`: `minimalist`, `harvard`, `professional`.
- `ELITE`: `minimalist`, `harvard`, `professional`, `linkedin`, `modern`.
- este endpoint **nao** retorna URL de download; ele apenas garante o artefato persistido.

**Respostas:** `201`, `400`, `401`, `403`, `404`, `429`, `500`

---

### `GET /renderer/render-png/:id`
Renderiza preview PNG (long strip) e retorna URL.

| | |
|---|---|
| **Auth** | JWT obrigatorio |
| **Query** | `templateId` |

**Respostas:** `200`, `400`, `401`, `403`, `404`

---

### `GET /resumes/:id/download-url`
Gera URL assinada para download do PDF gerado de um resume.

| | |
|---|---|
| **Auth** | JWT obrigatorio |
| **Path Param** | `id` = `resumeId` |
| **Query (opcional)** | `expiresInSeconds` (60..3600) |

**Respostas:** `200`, `403`, `404`

---

## 📊 Dashboard

### `GET /dashboard`
Retorna payload agregado: `candidateProfile` + lista de `resumes`.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Respostas:** `200`, `401`

---

## Variaveis de Ambiente Relevantes

| Variavel | Descricao |
|---|---|
| `ALLOW_PUBLIC_REGISTRATION` | Habilita cadastro publico sem token admin |
| `ADMIN_REGISTRATION_SECRET` | Token para cadastro restrito |
| `BILLING_PACKAGES_JSON` | JSON de pacotes de creditos |
| `SUPPORT_WHATSAPP_URL` | Link publico do WhatsApp de suporte |
| `MERCADO_PAGO_ACCESS_TOKEN` | Token Mercado Pago |
| `AI_USE_GEMINI_EXTRACT` | Ativa extracao IA no fluxo de geracao por arquivo/texto |
| `GOOGLE_AUTH_SUCCESS_REDIRECT_URL` | Redirect do callback Google |
| `FRONTEND_URL` | Base de retorno do checkout/oauth |
| `CORS_ORIGINS` | Origens permitidas |
