# Segurança, Autenticação e Controle de Acesso

O Applin opera com um modelo de acesso **híbrido**: administradores usam JWT convencional, enquanto usuários anônimos (candidatos) operam via Shadow Profiles com tokens temporais. Este documento detalha todos os mecanismos de segurança implementados.

---

## 1. Administrador (JWT Bearer)

### Autenticação
- **Endpoint:** `POST /auth/admin/login`
- **Credenciais:** `ADMIN_USERNAME` + `ADMIN_PASSWORD_HASH` (bcrypt) definidos no `.env`.
- **Resposta:** JWT assinado com `{ sub: adminUsername, type: 'admin' }`.
- **Expiração:** Configurável via `JWT_EXPIRES_IN` (padrão: **8 horas**).
- **Secret:** `JWT_SECRET` (variável de ambiente obrigatória).

### Proteção de Rotas
Todas as rotas `/admin/*` são protegidas pelo `AdminAuthGuard`:
- Valida o JWT no header `Authorization: Bearer <token>`.
- Verifica `type === 'admin'` no payload.
- Retorna 401 se expirado ou inválido → frontend redireciona para `/admin/login?expired=true`.

### Rotas Protegidas
```
GET  /admin/transactions
GET  /admin/candidates
GET  /admin/candidates/stats
GET  /admin/monitoring
GET  /admin/monitoring/ai
POST /admin/monitoring/ai/diagnostics
GET  /admin/notifications/telegram/status
POST /admin/notifications/telegram/test
GET  /admin/notifications/events/recent
GET  /admin/email-campaigns/stats
```

---

## 2. Shadow Profiles (Usuários Anônimos)

### Conceito
O Applin não exige cadastro nem login. Ao gerar um currículo, o sistema cria automaticamente um "Shadow Profile" no DynamoDB:

```
userId = anon_{email_sanitizado}
```

Exemplo: `anon_joao@gmail.com` → `anon_joao_gmail_com`

### Ciclo de Vida
1. Usuário informa e-mail no `/canvas`.
2. `POST /resumes/public/generate` cria/atualiza o perfil em `candidate_profiles`.
3. O resume é associado ao `candidateId` do perfil.
4. Um `publicEditToken` único é gerado e retornado ao frontend.
5. Todas as operações subsequentes usam esse token.

### Sem Senha
Shadow Profiles não possuem senha. A autenticação é feita exclusivamente via `publicEditToken` (próxima seção).

---

## 3. Token de Edição Pública (`publicEditToken`)

### Geração
- Gerado no backend ao criar o resume (UUID v4 ou hash único).
- Armazenado no registro do resume no DynamoDB.
- Retornado ao frontend na resposta de `/resumes/public/generate`.

### Uso
O frontend envia o token em todas as operações públicas via header:
```
x-resume-edit-token: <publicEditToken>
```

### Rotas que Exigem o Token
| Método | Endpoint | Ação |
|--------|----------|------|
| GET | `/resumes/public/:resumeId` | Recuperar sessão (link de e-mail) |
| PATCH | `/resumes/public/:resumeId` | Editar currículo |
| POST | `/resumes/public/:resumeId/preview-html` | Gerar preview HTML |
| POST | `/billing/public-checkout` | Iniciar pagamento |

### Validação
O backend verifica se o `publicEditToken` fornecido corresponde ao token armazenado no resume. Se não corresponder → 403 Forbidden.

### Expiração
O token é vinculado ao TTL do resume público (`PUBLIC_RESUME_ACCESS_TTL_MS`, padrão: **7 dias** = 604800000ms). Após esse período, links de recuperação por e-mail retornam erro e o frontend exibe mensagem de expiração.

---

## 4. Webhook do Mercado Pago (HMAC-SHA256)

### Validação de Assinatura
O endpoint `POST /billing/webhook` valida a autenticidade da notificação:

1. Extrai o header `x-signature` enviado pelo Mercado Pago.
2. Reconstrói o payload para hashing com `BILLING_WEBHOOK_SECRET`.
3. Compara o HMAC-SHA256 calculado com o recebido.
4. Se inválido → retorna 401 (rejeita silenciosamente).

### Bypass para Desenvolvimento
A variável `BILLING_WEBHOOK_SKIP_SIGNATURE=true` desabilita a validação em ambiente local. **Nunca habilitar em produção.**

### Idempotência
- O webhook verifica se a transação já está em `PROCESSING` ou `APPROVED_CREDITED`.
- Se já processada → retorna 200 sem reprocessar (idempotente).
- Previne entregas duplicadas em caso de retry do MP.

### Retry do Mercado Pago
Se o backend retornar 404 (pagamento não encontrado no MP), o sistema faz retry interno com delays progressivos:
- 1ª retry: 10 segundos
- 2ª retry: 30 segundos
- 3ª retry: 60 segundos

---

## 5. Rate Limiting (Throttling)

### Implementação
O Applin usa `@nestjs/throttler` com configuração por endpoint.

### Limites Conhecidos

| Endpoint | Limite | Janela | Escopo |
|----------|--------|--------|--------|
| `POST /resumes/public/generate` | 3 requisições | 1 hora | Por IP |

### Resposta ao Exceder
- Status: `429 Too Many Requests`
- Body: `{ message: "ThrottlerException: Too Many Requests" }`
- Frontend exibe: "Você atingiu o limite de gerações gratuitas por hora."

---

## 6. CORS (Cross-Origin Resource Sharing)

Configurado via variável `CORS_ORIGINS` (lista separada por vírgula):
```
CORS_ORIGINS=http://localhost:3000,http://localhost:3001,https://app.applin.com.br
```

Apenas origens listadas podem fazer requisições à API.

---

## 7. Segurança do S3 (Documentos)

| Medida | Implementação |
|--------|--------------|
| Acesso ao bucket | **Private** (sem ACL público) |
| Download de documentos | Exclusivamente via Presigned URLs |
| Validade das URLs | **7 dias** (604800 segundos) |
| Credenciais | `PROVIDER_ACCESS_KEY_ID` + `PROVIDER_SECRET_ACCESS_KEY` + `AWS_SESSION_TOKEN` |
| Limites de URL | Mínimo 60s, máximo 604800s (enforced no código) |

---

## 8. Segurança do Docker (Produção)

| Medida | Implementação |
|--------|--------------|
| Usuário não-root | Container API roda como `nestjs:nodejs` (UID 1001) |
| Docker Socket | Acessado apenas via proxy readonly (`tecnativa/docker-socket-proxy`) |
| Rede isolada | Todos os containers em bridge `internal-net` |
| Portas expostas | Apenas `127.0.0.1:3000` (localhost) — acesso externo via Cloudflare Tunnel |
| SSL/TLS | Gerenciado pela Cloudflare (zero config no servidor) |

---

## 9. Variáveis de Ambiente de Segurança

| Variável | Descrição |
|----------|-----------|
| `JWT_SECRET` | Secret para assinatura JWT do admin |
| `JWT_EXPIRES_IN` | TTL do token admin (padrão: `8h`) |
| `ADMIN_USERNAME` | Username do administrador |
| `ADMIN_PASSWORD_HASH` | Hash bcrypt da senha admin |
| `BILLING_WEBHOOK_SECRET` | Secret para validação HMAC do MP |
| `BILLING_WEBHOOK_SKIP_SIGNATURE` | Bypass de assinatura (apenas dev) |
| `CORS_ORIGINS` | Origens permitidas para CORS |
| `PUBLIC_RESUME_ACCESS_TTL_MS` | TTL do acesso público ao resume (7 dias) |

---

## 10. Diagrama de Acesso

```
┌─────────────────────────────────────────────────────┐
│                    FRONTEND                          │
├─────────────────────────────────────────────────────┤
│                                                     │
│  /admin/*  ──── JWT Bearer ────── AdminAuthGuard    │
│                                                     │
│  /canvas   ──── x-resume-edit-token ── Token Match  │
│                                                     │
│  /billing/webhook ── x-signature ── HMAC-SHA256     │
│                                                     │
│  /resumes/public/generate ── IP ── ThrottlerGuard   │
│                                                     │
└─────────────────────────────────────────────────────┘
```
