# Applin API — Referência de Endpoints

> **Base URL (dev):** `http://localhost:3000`  
> **Swagger UI (dev):** `http://localhost:3000/api`  
> **Versão:** 1.0  
> **Auth:** Bearer JWT em todos os endpoints protegidos (`Authorization: Bearer <token>`)

---

## Sumário

| Módulo | Endpoints |
|---|---|
| [Auth](#-auth) | 4 |
| [Users](#-users) | 4 |
| [Billing](#-billing) | 2 |
| [Candidate Profile](#-candidate-profile) | 3 |
| [Resumes](#-resumes) | 5 |
| [Dashboard](#-dashboard) | 1 |
| **Total** | **19** |

---

## 🔐 Auth

### `POST /auth/login`
Autentica um usuário com e-mail e senha e retorna um JWT de acesso.

| | |
|---|---|
| **Auth** | Pública |
| **Rate limit** | 8 req / 60s |

**Body:**
```json
{
  "email": "usuario@email.com",
  "senha": "minhasenha"
}
```

**Respostas:**
| Status | Descrição |
|---|---|
| `201` | Login bem-sucedido, retorna `{ access_token }` |
| `401` | Credenciais inválidas |

---

### `GET /auth/google`
Inicia o fluxo de login OAuth com o Google. Redireciona para a tela de consentimento do Google.

| | |
|---|---|
| **Auth** | Pública (GoogleAuthGuard) |

---

### `GET /auth/google/callback`
Callback do OAuth Google. Após autenticação, redireciona o usuário com o JWT via query string ou cookie.

| | |
|---|---|
| **Auth** | Pública (GoogleAuthGuard) |

---

### `GET /auth/me`
Retorna os dados do perfil do usuário autenticado a partir do JWT.

| | |
|---|---|
| **Auth** | 🔒 JWT obrigatório |

**Respostas:**
| Status | Descrição |
|---|---|
| `200` | Dados do usuário autenticado |
| `401` | Token ausente ou inválido |

---

## 👤 Users

### `POST /users`
Cria um novo usuário. O registro público pode estar desabilitado via variável de ambiente.

| | |
|---|---|
| **Auth** | Pública |
| **Rate limit** | 5 req / 60s |

**Body:**
```json
{
  "nome": "João Silva",
  "email": "joao@email.com",
  "senha": "minhasenha123",
  "adminToken": "opcional — necessário se ALLOW_PUBLIC_REGISTRATION=false"
}
```

**Respostas:**
| Status | Descrição |
|---|---|
| `201` | Usuário criado |
| `403` | Registro público desabilitado e token admin inválido |
| `409` | E-mail já cadastrado |

> **Nota:** Novos usuários recebem **1 crédito** gratuito ao criar a conta.

---

### `GET /users/me/credits`
Retorna o saldo de créditos disponíveis do usuário autenticado em tempo real. *(Adicionado em 13/04/2026)*

| | |
|---|---|
| **Auth** | 🔒 JWT obrigatório |

**Resposta 200:**
```json
{ "credits": 5 }
```

| Status | Descrição |
|---|---|
| `200` | Créditos retornados |
| `401` | Token ausente ou inválido |
| `404` | Usuário não encontrado |

---

### `PATCH /users/me`
Atualiza os dados do próprio usuário autenticado (nome, e-mail e/ou senha).

| | |
|---|---|
| **Auth** | 🔒 JWT obrigatório |

**Body (todos opcionais):**
```json
{
  "nome": "João Silva Atualizado",
  "email": "novo@email.com",
  "senhaAtual": "senhaAntiga",
  "novaSenha": "novaSenha123"
}
```

**Respostas:**
| Status | Descrição |
|---|---|
| `200` | Perfil atualizado |
| `400` | `senhaAtual` ausente ao tentar alterar senha |
| `401` | Senha atual incorreta |
| `409` | Novo e-mail já cadastrado por outro usuário |

---

### `GET /users`
Lista todos os usuários. **Restrito a administradores.**

| | |
|---|---|
| **Auth** | 🔒 JWT + Role `ADMIN` |

**Query params:**
| Param | Tipo | Descrição |
|---|---|---|
| `limit` | `number` | Itens por página (1–50, padrão 25) |
| `cursor` | `string` | Paginação por cursor (ID do último item) |

**Resposta 200:**
```json
{
  "items": [...],
  "nextCursor": "uuid-do-ultimo" 
}
```

---

## 💳 Billing

### `POST /billing/checkout`
Cria uma preferência de pagamento no Mercado Pago e retorna o link de checkout.

| | |
|---|---|
| **Auth** | 🔒 JWT obrigatório |

**Body:**
```json
{ "packageId": "pack_10" }
```

**Resposta 201:**
```json
{
  "initPoint": "https://www.mercadopago.com.br/checkout/...",
  "preferenceId": "..."
}
```

| Status | Descrição |
|---|---|
| `201` | Link de checkout gerado |
| `400` | `packageId` inválido |

> **Nota:** Os pacotes disponíveis são definidos pela variável de ambiente `BILLING_PACKAGES_JSON`.

---

### `POST /billing/webhook`
Webhook público chamado pelo Mercado Pago ao processar um evento de pagamento. Ao receber um pagamento `approved`, credita automaticamente a conta do usuário.

| | |
|---|---|
| **Auth** | Pública (sem JWT) |
| **Header** | `x-request-id` — usado para idempotência |

**Body (enviado pelo Mercado Pago):**
```json
{
  "type": "payment",
  "data": { "id": "mp_payment_id" }
}
```

**Resposta 200:**
```json
{ "received": true, "credited": true }
```

> **Segurança:** Implementa idempotência via `ConditionalCheckExpression` no DynamoDB — webhooks duplicados são ignorados com `{ "duplicate": true }`.

---

## 📄 Candidate Profile

### `GET /candidate-profile`
Retorna o perfil base do candidato do usuário autenticado.

| | |
|---|---|
| **Auth** | 🔒 JWT obrigatório |

**Resposta 200:** Objeto do perfil (sem `originalPdfKey` e `originalPdfUrl`) ou `null` se não existir.

---

### `PATCH /candidate-profile`
Atualiza parcialmente o perfil de candidato (dados manuais ou revisão pós-upload).

| | |
|---|---|
| **Auth** | 🔒 JWT obrigatório |

**Body:** Campos do `UpsertCandidateProfileDto` (todos opcionais).

> **Fluxo recomendado:** `POST /candidate-profile/upload` para extração via IA → `PATCH /candidate-profile` para revisão manual.

---

### `POST /candidate-profile/upload`
Faz upload do PDF do currículo original. Se `AI_USE_GEMINI_EXTRACT=true`, dispara o pipeline de extração via Gemini e preenche `masterData` automaticamente.

| | |
|---|---|
| **Auth** | 🔒 JWT obrigatório |
| **Content-Type** | `multipart/form-data` |
| **Rate limit** | 6 req / 60s |
| **Limite de tamanho** | 5 MB |

**Form data:**
| Campo | Tipo |
|---|---|
| `file` | PDF binário |

**Respostas 201:**
```json
// Sem IA habilitada:
{ "message": "CV uploaded successfully", "candidateId": "...", "status": "uploaded" }

// Com IA (sucesso):
{ "message": "CV uploaded successfully", "candidateId": "...", "status": "extracted", "warnings": [] }

// Com IA (falha de extração):
{ "message": "CV uploaded successfully", "candidateId": "...", "status": "failed", "extractionMessage": "..." }
```

> **Validação:** Verifica magic bytes do PDF além do MIME type para evitar spoofing.

---

## 📝 Resumes

### `POST /resumes`
Cria uma variante de currículo manualmente, sem uso de IA. Persiste um snapshot JSON já definido pelo cliente.

| | |
|---|---|
| **Auth** | 🔒 JWT obrigatório |

**Body:** `CreateResumeDto` com `candidateId` obrigatório.

**Respostas:**
| Status | Descrição |
|---|---|
| `201` | Currículo criado |
| `403` | `candidateId` não pertence ao usuário |
| `404` | Perfil de candidato não encontrado |

---

### `POST /resumes/generate`
Gera uma variante de currículo otimizada para ATS usando Gemini. **Consome 1 crédito.**

| | |
|---|---|
| **Auth** | 🔒 JWT obrigatório |
| **Header** | `x-request-id` (opcional, para rastreabilidade) |

**Body:**
```json
{
  "candidateId": "uuid",
  "jobDescription": "Texto da vaga de emprego...",
  "targetLanguage": "pt"
}
```

> `targetLanguage` aceita: `pt` | `en` | `es`. A vaga e o currículo podem estar em idiomas diferentes do idioma alvo.

**Respostas:**
| Status | Descrição |
|---|---|
| `201` | Variante otimizada criada |
| `402` | Créditos insuficientes (`INSUFFICIENT_CREDITS`) |

---

### `GET /resumes/candidate/:candidateId`
Lista todos os currículos de um candidato.

| | |
|---|---|
| **Auth** | 🔒 JWT obrigatório |

**Path params:**
| Param | Descrição |
|---|---|
| `candidateId` | ID do perfil de candidato |

**Respostas:**
| Status | Descrição |
|---|---|
| `200` | Lista de currículos (sem `pdfKey` e `pdfUrl`) |
| `403` | Candidato não pertence ao usuário |
| `404` | Perfil não encontrado |

---

### `GET /resumes/:id`
Retorna um currículo específico pelo seu ID.

| | |
|---|---|
| **Auth** | 🔒 JWT obrigatório |

**Respostas:**
| Status | Descrição |
|---|---|
| `200` | Currículo retornado |
| `403` | Currículo não pertence ao usuário |
| `404` | Não encontrado |

---

### `PATCH /resumes/:id`
Atualiza os dados de um currículo existente.

| | |
|---|---|
| **Auth** | 🔒 JWT obrigatório |

**Body:** `UpdateResumeDto` (campos opcionais).

**Respostas:**
| Status | Descrição |
|---|---|
| `200` | Currículo atualizado |
| `403` | Não autorizado |
| `404` | Não encontrado |

---

## 📊 Dashboard

### `GET /dashboard`
Retorna os dados agregados do usuário autenticado: perfil de candidato e todos os currículos associados.

| | |
|---|---|
| **Auth** | 🔒 JWT obrigatório |

**Resposta 200:**
```json
{
  "candidateProfile": { "...dados do perfil (sem pdfKey/pdfUrl)..." },
  "resumes": [ { "...currículo sem pdfKey/pdfUrl..." } ]
}
```

> Se o usuário não tiver perfil de candidato criado, retorna `{ "candidateProfile": null, "resumes": [] }`.

---

## Variáveis de Ambiente Relevantes

| Variável | Descrição |
|---|---|
| `ALLOW_PUBLIC_REGISTRATION` | `true` para permitir cadastro público sem token |
| `ADMIN_REGISTRATION_SECRET` | Token admin para registros restritos |
| `BILLING_PACKAGES_JSON` | JSON com os pacotes de créditos disponíveis |
| `MERCADO_PAGO_ACCESS_TOKEN` | Token de acesso à API do Mercado Pago |
| `AI_USE_GEMINI_EXTRACT` | `true` para ativar extração automática por IA no upload |
| `CORS_ORIGINS` | Origens permitidas (separadas por vírgula) |
