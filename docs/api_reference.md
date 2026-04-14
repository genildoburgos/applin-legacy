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
| [Auth](#-auth) | 5 |
| [Users](#-users) | 4 |
| [Billing](#-billing) | 2 |
| [Candidate Profile](#-candidate-profile) | 4 |
| [Resumes](#-resumes) | 7 |
| [Renderer](#-renderer) | 4 |
| [Files](#-files) | 1 |
| [Dashboard](#-dashboard) | 1 |
| **Total** | **30** |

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
  "supportUrl": "https://wa.me/5511999999999",
  "billingPackages": {
    "pack_10": { "credits": 10, "priceCents": 1990, "label": "10 Creditos" }
  }
}
```

Campos de origem:
- `supportUrl` -> `SUPPORT_WHATSAPP_URL`
- `billingPackages` -> parse de `BILLING_PACKAGES_JSON`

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
{ "credits": 5 }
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

### `POST /billing/checkout`
Cria preferencia de pagamento no Mercado Pago.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Body (exemplo):**
```json
{ "packageId": "pack_10" }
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

### `POST /candidate-profile/upload`
Upload de arquivo de curriculo (PDF/DOCX), com extracao IA opcional.

| | |
|---|---|
| **Auth** | JWT obrigatorio |
| **Content-Type** | `multipart/form-data` |
| **Rate limit** | 6 req / 60s |
| **Limite** | 5 MB |

**Form-data:**
- `file` (PDF ou DOCX)

**Respostas:** `201`, `400`, `401`

---

### `POST /candidate-profile/parse-text`
Processa texto colado do curriculo e pode extrair estrutura com IA.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Body (exemplo):**
```json
{
  "rawText": "texto do curriculo..."
}
```

**Respostas:** `201`, `400`, `401`

---

## 📝 Resumes

### `POST /resumes`
Cria variante manual (sem IA), validando ownership do `candidateId`.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Body:** `CreateResumeDto`

**Respostas:** `201`, `403`, `404`

---

### `GET /resumes/candidate/:candidateId`
Lista resumes do candidato informado.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Respostas:** `200`, `403`, `404`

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

### `PATCH /resumes/:resumeId/unlock`
Desbloqueia resume FREE para PREMIUM e consome 1 credito.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Respostas:** `200`, `400`, `403`, `404`

---

## 🖨️ Renderer

### `POST /renderer/resume/:id/pdf`
Renderiza resume para PDF e retorna URL assinada.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Body (exemplo):**
```json
{
  "templateId": "harvard",
  "expiresInSeconds": 1200
}
```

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

### `POST /renderer/parse-file`
Extrai/normaliza texto de arquivo PDF ou DOCX.

| | |
|---|---|
| **Auth** | JWT obrigatorio |
| **Content-Type** | `multipart/form-data` |

**Form-data:** `file`

**Respostas:** `201`, `400`, `401`

---

### `POST /renderer/parse-text`
Extrai/normaliza texto puro colado.

| | |
|---|---|
| **Auth** | JWT obrigatorio |

**Body (exemplo):**
```json
{
  "rawText": "texto do curriculo..."
}
```

**Respostas:** `201`, `400`, `401`

---

## 📁 Files

### `GET /files/:id/presigned-url`
Gera URL assinada para download de arquivo privado (resume ou candidate-profile).

| | |
|---|---|
| **Auth** | JWT obrigatorio |
| **Query** | `source=resume|candidate-profile` (opcional, padrao `resume`) |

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
| `AI_USE_GEMINI_EXTRACT` | Ativa extracao IA em uploads/parse |
| `GOOGLE_AUTH_SUCCESS_REDIRECT_URL` | Redirect do callback Google |
| `FRONTEND_URL` | Base de retorno do checkout/oauth |
| `CORS_ORIGINS` | Origens permitidas |
