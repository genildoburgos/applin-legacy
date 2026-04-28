# Applin API - Referencia de Endpoints

> Base URL (dev): `http://localhost:3000`  
> Swagger UI (dev): `http://localhost:3000/api`  
> Versao de referencia desta documentacao: `2026-04-24`  
> Auth padrao: Bearer JWT nos endpoints protegidos (`Authorization: Bearer <token>`)

Este documento descreve os contratos relevantes da API do Applin no estado atual do produto, incluindo login enriquecido, geracao de curriculos ATS, preview HTML fiel ao PDF e exportacao final.

---

## Sumario

| Modulo | Endpoints |
|---|---:|
| App | 1 |
| Health | 1 |
| Auth | 7 |
| Users | 4 |
| Billing | 3 |
| Candidate Profile | 2 |
| Resumes | 10 |
| Dashboard | 1 |
| **Total** | **29** |

---

## Convencoes Gerais

- Formato padrao: `application/json`, exceto upload multipart.
- Todos os endpoints protegidos exigem JWT valido.
- Ownership e obrigatoria para leitura, edicao, preview, renderizacao e exclusao de curriculos.
- O backend e a autoridade final para `credits`, `accountPlan`, ownership e permissao de template.
- Usuarios `FREE` podem gerar curriculos em `pt`, `en` e `es`. A restricao de idioma nao existe mais.
- Restricoes por plano continuam valendo para template de preview/renderizacao final:
  - `FREE`: `minimalist`
  - `CLASSIC`: `minimalist | harvard | professional`
  - `ELITE`: `minimalist | harvard | professional | linkedin | modern`

---

## Auth

### `POST /auth/login`
Autentica com email e senha e retorna sessao enriquecida para reduzir round trips no frontend.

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
    "role": "user"
  },
  "credits": 1,
  "accountPlan": "FREE"
}
```

**Respostas:** `201`, `401`

---

### `POST /auth/forgot-password`
Recebe um email e, quando elegivel, dispara a jornada de recuperacao.

| Campo | Valor |
|---|---|
| Auth | Publica |
| Rate limit | 5 req / 60s |

**Body (exemplo):**
```json
{
  "email": "usuario@email.com"
}
```

**Resposta 201 (exemplo):**
```json
{
  "message": "Se o e-mail existir, enviaremos instrucoes de recuperacao."
}
```

**Respostas:** `201`

---

### `POST /auth/reset-password`
Recebe o token de recuperacao e a nova senha local.

| Campo | Valor |
|---|---|
| Auth | Publica |

**Body (exemplo):**
```json
{
  "token": "jwt_de_recuperacao",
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
Inicia o login OAuth com Google.

| Campo | Valor |
|---|---|
| Auth | Publica (GoogleAuthGuard) |

---

### `GET /auth/google/callback`
Callback do OAuth Google. O backend autentica o usuario e devolve o token para o fluxo do frontend/BFF.

| Campo | Valor |
|---|---|
| Auth | Publica (GoogleAuthGuard) |

---

### `GET /auth/me`
Retorna o usuario autenticado atual com snapshot de saldo e plano.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

**Resposta 200 (exemplo):**
```json
{
  "id": "user_123",
  "email": "usuario@email.com",
  "nome": "Usuario",
  "role": "user",
  "credits": 3,
  "accountPlan": "CLASSIC"
}
```

**Respostas:** `200`, `401`

---

### `POST /auth/logout`
Invalida a sessao atual.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

Comportamento:
- se houver sessao via cookie HttpOnly, o backend limpa o cookie
- se o fluxo for Bearer JWT em storage do frontend, a remocao local do token continua responsabilidade do front

**Respostas:** `204`, `401`

---

## App

### `GET /app/config`
Retorna configuracoes remotas publicas para suporte e precificacao.

| Campo | Valor |
|---|---|
| Auth | Publica |

**Resposta 200 (exemplo):**
```json
{
  "supportUrl": null,
  "billingPackages": {
    "pack_popular": {
      "title": "3 Curriculos Otimizados",
      "credits": 3,
      "price": 19
    },
    "pack_elite": {
      "title": "10 Curriculos Otimizados Premium",
      "credits": 10,
      "price": 79
    }
  }
}
```

**Respostas:** `200`, `500`

---

## Health

### `GET /health`
Health check publico para monitoramento do servidor e conectividade com DynamoDB.

| Campo | Valor |
|---|---|
| Auth | Publica |

**Resposta 200 (exemplo):**
```json
{
  "status": "ok",
  "timestamp": "2026-04-24T15:20:00.000Z",
  "version": "0.1.0",
  "dynamodb": {
    "status": "up",
    "latencyMs": 11
  },
  "cached": false
}
```

**Respostas:** `200`

---

## Users

### `POST /users`
Cria um usuario. Pode exigir `adminToken` quando o cadastro publico estiver desativado.

| Campo | Valor |
|---|---|
| Auth | Publica |
| Rate limit | 5 req / 60s |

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

Observacao:
- novo usuario inicia com `credits: 1` e `accountPlan: "FREE"`

---

### `GET /users/me/credits`
Retorna o saldo de creditos e o plano atual do usuario autenticado.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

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
Atualiza dados do proprio usuario.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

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
Lista usuarios. Uso administrativo.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

**Respostas:** `200`, `401`, `403`

---

## Candidate Profile

### `GET /candidate-profile`
Retorna o perfil base do candidato autenticado.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

**Respostas:** `200`, `401`, `404`

---

### `PATCH /candidate-profile`
Atualiza o perfil base estruturado do candidato.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

**Respostas:** `200`, `400`, `401`

---

## Resumes

### `POST /resumes`
Cria manualmente uma variante de curriculo sem IA.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

**Body (exemplo):**
```json
{
  "candidateId": "cand_123",
  "jobDescription": "Descricao da vaga",
  "targetLanguage": "pt",
  "data": {
    "name": "Joao Silva",
    "summary": "Resumo"
  }
}
```

**Respostas:** `201`, `400`, `401`

---

### `GET /resumes`
Lista curriculos do usuario autenticado.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

**Query params:**
- `limit` entre `1` e `50`

**Respostas:** `200`, `400`, `401`

---

### `GET /resumes/:id`
Retorna um curriculo especifico.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

**Respostas:** `200`, `401`, `403`, `404`

---

### `PATCH /resumes/:id`
Atualiza `resume.data`. Ao persistir alteracoes de conteudo, o PDF atual e invalidado e passa a exigir nova renderizacao.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

**Body (exemplo):**
```json
{
  "data": {
    "name": "Joao Silva",
    "title": "Senior Backend Engineer",
    "summary": "Resumo atualizado pelo usuario"
  }
}
```

**Respostas:** `200`, `400`, `401`, `403`, `404`

---

### `DELETE /resumes/:id`
Exclui um curriculo do dashboard.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

**Respostas:** `204`, `401`, `403`, `404`

---

### `POST /resumes/generate`
Gera um curriculo ATS a partir de um `candidate_profile` existente.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |
| Rate limit | 3 req / 60s |

**Body (exemplo):**
```json
{
  "candidateId": "cand_123",
  "jobDescription": "Descricao completa da vaga",
  "targetLanguage": "en"
}
```

**Resposta 201 (exemplo):**
```json
{
  "id": "resume_123",
  "candidateId": "cand_123",
  "jobDescription": "Descricao completa da vaga",
  "targetLanguage": "en",
  "data": {},
  "pdfStatus": "not_generated"
}
```

**Respostas:** `201`, `400`, `401`, `402`, `404`, `429`

Observacoes:
- consome `1` credito por geracao ATS
- em falha apos consumo, o backend executa refund
- `FREE` tambem pode escolher `pt`, `en` ou `es`

---

### `POST /resumes/generate-from-file`
Executa o fluxo unificado de ingestao de arquivo ou texto bruto, extracao estrutural e geracao ATS para a vaga informada.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |
| Content-Type | `multipart/form-data` |
| Rate limit | 3 req / 60s |

**Campos aceitos:**
- `file`: PDF ou DOCX
- `rawText`: texto bruto alternativo ao arquivo
- `jobDescription`: obrigatorio
- `targetLanguage`: `pt | en | es`

**Resposta 201 (exemplo):**
```json
{
  "candidateId": "cand_123",
  "resumeId": "resume_123",
  "warnings": []
}
```

**Respostas:** `201`, `400`, `401`, `402`, `413`, `429`

Observacoes:
- endpoint usado pela jornada principal em `/curriculos`
- aceita upload ou texto bruto
- `FREE` nao sofre mais restricao de idioma

---

### `POST /resumes/:id/preview-html`
Gera HTML de preview fiel ao mesmo pipeline visual usado na geracao final do PDF.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

**Body (exemplo):**
```json
{
  "templateId": "harvard",
  "resumeData": {
    "name": "Joao Silva",
    "title": "Senior Backend Engineer",
    "summary": "Resumo ajustado localmente no preview"
  }
}
```

**Resposta 201 (exemplo):**
```json
{
  "resumeId": "resume_123",
  "templateId": "harvard",
  "html": "<!doctype html><html>...</html>"
}
```

**Respostas:** `201`, `400`, `401`, `403`, `404`

Observacoes:
- pode receber `resumeData` como override sem persistencia
- usa o mesmo renderer de templates do PDF final
- respeita ownership e permissao de template por `accountPlan`

---

### `POST /resumes/:id/pdf`
Gera ou reaproveita o PDF final do curriculo.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |
| Rate limit | 5 req / 60s |

**Body (exemplo):**
```json
{
  "templateId": "professional"
}
```

**Resposta 201 (exemplo):**
```json
{
  "resumeId": "resume_123",
  "status": "ready",
  "templateId": "professional",
  "version": "3",
  "wasReused": false
}
```

**Respostas:** `201`, `400`, `401`, `403`, `404`, `429`, `500`

Observacoes:
- aplica as regras de template por plano
- o arquivo fica privado no storage
- o download e feito em chamada separada

---

### `GET /resumes/:id/download-url`
Gera URL assinada para download do PDF pronto.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

**Query params:**
- `expiresInSeconds` opcional, entre `60` e `3600`

**Resposta 200 (exemplo):**
```json
{
  "url": "https://signed-url"
}
```

**Respostas:** `200`, `400`, `401`, `403`, `404`

---

## Billing

### `GET /billing/history`
Retorna o historico de compras do usuario autenticado.

### `POST /billing/checkout`
Cria a preferencia de pagamento para compra de creditos.

### `POST /billing/webhook`
Recebe confirmacoes do gateway de pagamento.

Observacoes de negocio:
- o webhook e idempotente
- a creditação de saldo e a promocao de plano sao feitas de forma atomica

---

## Dashboard

### `GET /dashboard`
Retorna dados agregados para o frontend, incluindo snapshot de perfil e curriculos.

| Campo | Valor |
|---|---|
| Auth | JWT obrigatorio |

**Respostas:** `200`, `401`

---

## Notas de Integracao para o Frontend

- A jornada de entrada e landing page com geracao inicial fica em `/curriculos`.
- O dashboard principal, historico e hub de geracao para usuarios logados fica em `/app`.
- `/gerar` permanece apenas como redirect de compatibilidade para `/curriculos`.
- O frontend pode usar o payload enriquecido de `POST /auth/login` e `GET /auth/me` para hidratar `user`, `credits` e `accountPlan`.
- O preview de alta fidelidade deve usar `POST /resumes/:id/preview-html`.
- Antes de exportar PDF, o frontend deve:
  1. persistir edits locais via `PATCH /resumes/:id`
  2. revalidar creditos e plano
  3. chamar `POST /resumes/:id/pdf`
  4. obter a URL final via `GET /resumes/:id/download-url`
