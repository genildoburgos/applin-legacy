# ADR V2-002 — Draft e finalização idempotente

**Versão:** `v2/1.0.0`. O registro `resume` é o draft e unidade de idempotência; não há sessão concorrente. `POST /resumes/public/drafts` persiste fonte (`existing`/`scratch`), perfil estruturado, vaga, idioma, template, e-mail/consentimento e atribuição sem PII; retorna `resumeId`, `publicEditToken`, `contentVersion: 1` e `generationStatus: DRAFT`. `Idempotency-Key` é obrigatório.

`POST /resumes/public/:resumeId/finalize` exige `x-resume-edit-token` e `Idempotency-Key`; recebe `{ "mode":"FREE", "offerId":null }` ou `{ "mode":"PAID", "offerId":"COMPLETE", "orderId":"ord_123" }`. PAID exige entitlement confirmado pelo backend. `GET /resumes/public/:resumeId/status` exige o mesmo token e retorna somente estado seguro, tentativa, contentVersion, previewAvailable e artefatos bloqueados; nunca retorna currículo completo, e-mail, tokens internos ou URLs assinadas.

Estados de geração: `DRAFT → QUEUED → PROCESSING → COMPLETED`, com `PROCESSING → FAILED → QUEUED`. Estados de pagamento são separados: `NOT_PAID → PAYMENT_PENDING → PAID_AWAITING_GENERATION → FULFILLED`, ou `GENERATION_FAILED`. Pagamento confirmado não é falha de pagamento.

Mesma idempotency key e payload retornam a resposta original; payload diferente retorna `409 IDEMPOTENCY_KEY_REUSED`. Concorrência, refresh, retry e webhook duplicado são no-op ou retornam o estado vencedor. A chave de job é `resumeId + contentVersion`.

`POST /resumes/public/generate` permanece compatível e pode internamente criar draft/finalizar grátis sem mudar seu contrato público. Compra posterior continua usando checkout com `resumeId/publicEditToken`; webhook e recuperação administrativa reutilizam o mesmo comando. O enum legado de transação permanece (`PENDING`, `PROCESSING`, `APPROVED_CREDITED`, `CREDIT_FAILED`), com `fulfillmentStatus` separado quando necessário.

Erros: `400 INVALID_DRAFT`, `401 PUBLIC_TOKEN_REQUIRED`, `403 PUBLIC_TOKEN_INVALID`, `404 RESUME_NOT_FOUND`, `409 IDEMPOTENCY_KEY_REUSED`/`INVALID_STATE_TRANSITION`, `422 PAYMENT_NOT_CONFIRMED`, `429 RATE_LIMITED`, `503 GENERATION_UNAVAILABLE`.
