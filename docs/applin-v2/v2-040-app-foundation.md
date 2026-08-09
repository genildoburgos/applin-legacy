# V2-040 — Mini-spec executável da fundação `/app`

**Branch:** `feature/v2-app-foundation`
**Base:** `9de56d7585b497f3bbb22f83ed20edf368e6a190`
**Escopo desta tarefa:** especificação somente; nenhuma autenticação ou tela implementada.

## Modelo persistido

`accounts`: `accountId` (UUID/ULID), `emailHash`, `emailCanonical` protegido, `emailVerifiedAt`, `status`, `createdAt`, `updatedAt`. O e-mail é único por conta; respostas públicas não revelam existência.

`app_sessions`: `sessionId`, `accountId`, `tokenHash`, `expiresAt`, `createdAt`, `lastUsedAt`, `revokedAt`, `ipHash` e `userAgentHash`. O token bruto nunca é persistido.

`app_auth_challenges`: `challengeId`, `emailHash`, `codeHash`, `purpose`, `expiresAt`, `attempts`, `consumedAt`, `createdAt`. TTL obrigatório, uso único e limite de tentativas.

`app_claim_audits`: `claimId`, `accountId`, `candidateId`, `result`, `contractVersion`, `createdAt`, `idempotencyKeyHash`. Não armazenar token ou conteúdo de currículo.

`candidate_profiles.accountId` será adicionado de forma opcional. O `candidateId` legado permanece estável para não quebrar Canvas, billing ou índices existentes.

## Sessão e autenticação

Rotas planejadas:

| Rota | Resposta |
|---|---|
| `POST /app/auth/request` | `202` sempre que o formato for válido; dispara link/código sem enumeração |
| `POST /app/auth/verify` | valida desafio, cria/recupera conta e define cookie de sessão |
| `POST /app/auth/logout` | revoga sessão atual |
| `GET /app/auth/session` | retorna conta mínima autenticada |

O link mágico deve conter nonce de uso único com expiração curta; o código deve ser limitado por e-mail e IP normalizados. Rate limits recomendados: 5 solicitações por e-mail/hora, 20 por IP/hora, 5 tentativas por desafio e cooldown de reenvio de 60 segundos.

Sessão usa cookie `Secure`, `HttpOnly`, `SameSite=Lax`, escopo restrito e rotação após verificação. Não usar `AdminAuthGuard`, JWT administrativo, `users` administrativa ou tokens em `localStorage`.

## Claim e ownership

`POST /app/claims/resumes` exige sessão com `emailVerifiedAt` e `Idempotency-Key`. O backend localiza exclusivamente o perfil `anon_<email_normalizado>`, vincula `accountId` e registra auditoria. O claim é idempotente e não troca o `candidateId`.

Autorização obrigatória em toda leitura/edição/download:

```text
session.accountId → candidate_profile.accountId → resume.candidateId
```

Falha de ownership retorna `404` indistinguível quando possível. Conhecer e-mail, `candidateId`, `resumeId` ou token de outro usuário não concede acesso. Entitlements pagos existentes são apenas lidos; não criar billing recorrente.

## Módulos backend

- `AppAccountsModule`: contas e normalização de e-mail.
- `AppAuthModule`: desafios, envio, verificação e sessões.
- `AppClaimsModule`: claim e auditoria.
- `AppResumesModule`: lista, busca, abertura autorizada e criação manual.
- `AppAccountController`: conta, plano gratuito e logout.

Os módulos não importam `AdminAuthModule` como mecanismo de autenticação. Podem reutilizar apenas infraestrutura neutra de DynamoDB, e-mail e rate limiting.

## Telas mínimas

- `/app/login`: e-mail e estado de envio/verificação.
- `/app`: início, currículos recentes e estados.
- `/app/buscar`: busca por nome, cargo ou vaga.
- `/app/criar`: formulário manual sem IA.
- `/app/conta`: e-mail verificado, plano gratuito, segurança e sair.

Todas as rotas `/app/*` devem emitir `noindex, follow`, ter navegação mobile-first e estados loading/empty/error acessíveis.

## Estados e erros

Auth: `REQUESTED`, `DELIVERED`, `VERIFIED`, `EXPIRED`, `CONSUMED`, `RATE_LIMITED`.
Claim: `PENDING`, `CLAIMED`, `ALREADY_CLAIMED`, `NOT_ELIGIBLE`, `UNAUTHORIZED`.

Erros estáveis: `AUTH_CHALLENGE_EXPIRED`, `AUTH_CODE_INVALID`, `AUTH_TOO_MANY_ATTEMPTS`, `SESSION_EXPIRED`, `EMAIL_NOT_VERIFIED`, `CLAIM_NOT_AUTHORIZED`, `CLAIM_IDEMPOTENCY_CONFLICT`, `RESUME_NOT_OWNED`.

## Migração segura

1. Criar tabelas/atributos opcionais sem alterar fluxo público.
2. Ativar autenticação atrás de `APP_USER_AUTH_ENABLED`, default desligado.
3. Testar verificação e sessões em staging.
4. Ativar claim atrás de `APP_CLAIM_RESUMES_ENABLED` por convite.
5. Auditar ownership antes de ampliar listagem.
6. Nenhuma migração apaga `candidateId`, perfis sombra, tokens públicos ou entitlements.

## Divisão futura

- **V2-041:** shell, rotas, criação manual sem IA e noindex; sem auth real.
- **V2-060:** desafios, verificação, sessão e proteção contra enumeração.
- **V2-061:** claim idempotente, vínculo `accountId` e autorização API.
- **V2-062:** lista, busca, conta, abertura autorizada e testes de ownership.

## Testes obrigatórios

- desafio expira, é consumido uma vez e limita tentativas;
- solicitação não enumera e-mails;
- sessão expira, gira e revoga;
- claim repetido é idempotente;
- claim de e-mail diferente é negado;
- usuário A não lista/abre currículo de B;
- currículo manual não chama IA;
- rotas `/app/*` são `noindex, follow`;
- falhas não vazam tokens, e-mails ou conteúdo em logs.
