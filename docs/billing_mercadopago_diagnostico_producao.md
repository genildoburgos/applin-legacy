# Diagnóstico de Produção — Billing Mercado Pago (arquivo por arquivo)

> Objetivo: explicar exatamente quais arquivos participam do fluxo de pagamento, como os créditos são atualizados e onde normalmente quebra quando o checkout aprova mas o saldo não sobe.

## 1) Arquivos envolvidos (arquivo por arquivo)

### Frontend (Next.js)

- `front/app/planos/page.tsx`
  - Exibe os planos (`pack_essential`, `pack_pro`, `pack_expert`).
  - Chama `billingService.createCheckout(planId)` e redireciona para `initPoint` do Mercado Pago.

- `front/services/billing.service.ts`
  - Cliente HTTP do checkout.
  - Faz `POST /billing/checkout` com `{ packageId }`.

- `front/lib/api.ts`
  - Configura `axios` com `baseURL = NEXT_PUBLIC_API_URL` (fallback `http://localhost:3000`).
  - Injeta `Authorization: Bearer <token>` via interceptor.

- `front/app/planos/sucesso/page.tsx`
  - Página pós-pagamento aprovado.
  - Faz `fetchMe()` + `fetchCredits()` e mais 4 tentativas de `fetchCredits()` com intervalo de 700ms.
  - Redireciona para `/gerar` após 4s.

- `front/app/planos/pendente/page.tsx`
  - Página de pagamento pendente.
  - Executa `fetchCredits()` a cada 5s para refletir confirmação tardia.

- `front/store/authStore.ts`
  - Método `fetchCredits()` consome `usersService.getCredits()`.

- `front/services/users.service.ts`
  - Faz `GET /users/me/credits`.

---

### API (NestJS)

- `api/src/core/billing/billing.module.ts`
  - Registra `BillingController` e `BillingService`.
  - Importa módulos de auth, users e DynamoDB.

- `api/src/core/billing/billing.controller.ts`
  - `POST /billing/checkout` (autenticado): recebe `packageId` e chama `createCheckoutPreference`.
  - `POST /billing/webhook` (público): normaliza `type` e `id` de body/query e chama `handleWebhookNotification`.

- `api/src/core/billing/dto/create-checkout.dto.ts`
  - Validação de entrada do checkout (`packageId` obrigatório/string).

- `api/src/core/billing/dto/mercado-pago-webhook.dto.ts`
  - DTO do payload esperado de webhook (`type`, `data.id`, `action` opcional).

- `api/src/core/billing/billing.service.ts`
  - Integra diretamente com SDK Mercado Pago (`Preference`, `Payment`).
  - Cria checkout preference com `external_reference`, `metadata`, `items`, `back_urls`, `notification_url`.
  - No webhook: consulta pagamento no MP, valida `status=approved`, resolve créditos, faz idempotência e aplica crédito.
  - Atualiza tabela de transações com status de processamento.

- `api/src/core/users/users.service.ts`
  - `addCredits(userId, amount)`: incrementa crédito de forma atômica no DynamoDB.
  - `getCredits(userId)`: retorna créditos atuais.

- `api/src/core/users/users.controller.ts`
  - `GET /users/me/credits`: endpoint consumido pelo front para exibir saldo.

---

### Infra / Configuração

- `.env.example`
  - Define variáveis críticas: `MERCADO_PAGO_ACCESS_TOKEN`, `BILLING_WEBHOOK_URL`, `BILLING_PACKAGES_JSON`, `TABLE_USERS`, `TABLE_TRANSACTIONS`, `NEXT_PUBLIC_API_URL`, `FRONTEND_URL`.

- `infra/terraform/dynamodb.tf`
  - Tabela `users` (hash key `id`).
  - Tabela `transactions` (hash key `paymentId`) usada para idempotência do webhook.

- `infra/terraform/outputs.tf`
  - Exporta nome das tabelas, inclusive `transactions_table_name`.

- `docker-compose.yml`
  - Publica API em `3000` e front em `3001`; influencia URLs usadas em dev.


## 2) Fluxo atual em produção (ponta a ponta)

1. Usuário clica em comprar em `front/app/planos/page.tsx`.
2. Front chama `POST /billing/checkout` via `front/services/billing.service.ts`.
3. `BillingController.checkout()` pega `req.user.id` e chama `BillingService.createCheckoutPreference(userId, packageId)`.
4. `BillingService`:
   - Resolve pacote em `BILLING_PACKAGES_JSON`.
   - Cria preferência MP com:
     - `external_reference = userId`.
     - `metadata = { packageId, credits }`.
     - `items[0].id = packageId`.
     - `back_urls = /planos/sucesso|falha|pendente`.
     - `notification_url` vindo de `BILLING_WEBHOOK_URL` (ou fallback por `API_URL`/`BACKEND_URL`/`APP_URL`).
5. Front redireciona para `initPoint` (checkout do Mercado Pago).
6. Após pagamento, MP redireciona usuário ao front (`/planos/sucesso` etc.) e envia webhook para `POST /billing/webhook`.
7. `BillingController.webhook()` extrai `type` e `paymentId` de body/query e chama `handleWebhookNotification`.
8. `BillingService.handleWebhookNotification()`:
   - Só processa se `type === "payment"` e `data.id` presente.
   - Consulta pagamento no MP (`Payment.get(id)`).
   - Só continua se `status === "approved"`.
   - Recupera `userId` por `external_reference`.
   - Resolve quantidade de créditos.
   - Cria registro em `transactions` com condição `attribute_not_exists(paymentId)` para evitar duplicidade.
   - Se inseriu: chama `usersService.addCredits(userId, credits)`.
   - Marca transação como `APPROVED_CREDITED`.
9. Front consulta `GET /users/me/credits` para refletir o saldo atualizado.


## 3) Lógica de atualização de crédito (detalhada)

Em `api/src/core/billing/billing.service.ts`, a quantidade de crédito é resolvida na ordem:

1. `paymentData.metadata.credits` (número inteiro positivo).
2. `paymentData.metadata.packageId` ou `paymentData.metadata.package_id` -> busca no `BILLING_PACKAGES_JSON`.
3. `paymentData.additional_info.items[0].id` -> busca no `BILLING_PACKAGES_JSON`.

Se não conseguir resolver créditos válidos (>0), o webhook retorna `credited: false`.

### Idempotência

- Antes de creditar, cria registro na tabela `transactions` com `paymentId`.
- Usa `ConditionExpression: attribute_not_exists(paymentId)`.
- Se o mesmo webhook chegar de novo, detecta duplicidade e não credita duas vezes.

### Estados de transação

- Inicial: `PROCESSING`
- Sucesso: `APPROVED_CREDITED`
- Falha no crédito: `CREDIT_FAILED`

### Aplicação de saldo

- `usersService.addCredits()` executa `UpdateCommand` com:
  - `ConditionExpression: attribute_exists(id)`
  - `UpdateExpression: SET credits = if_not_exists(credits, :zero) + :amount`
- Retorna novo saldo e loga evento `CREDIT_ADDED`.


## 4) Matriz de diagnóstico (produção)

| Causa provável | Evidência no código / logs | Impacto | Como validar em produção |
|---|---|---|---|
| `notification_url` ausente/incorreta | `resolveNotificationUrl()` depende de `BILLING_WEBHOOK_URL` ou `API_URL/BACKEND_URL/APP_URL` | Checkout aprova, webhook não chega, sem crédito | Ver payload criado da preferência e logs de criação; conferir URL pública acessível externamente |
| Webhook chega com `type/id` não extraído | `billing.controller.ts` extrai de body/query e pode gerar vazio | `handleWebhookNotification` retorna `credited: false` | Logar body/query recebido e confirmar `type=payment` e `id` real |
| Pagamento ainda não está `approved` quando consultado | `handleWebhookNotification` ignora status diferente de `approved` | Sem crédito naquele evento | Conferir no painel MP status final e timeline de notificações |
| `external_reference` ausente | Serviço loga `BILLING_WEBHOOK_MISSING_USER` | Não identifica usuário para creditar | Inspecionar pagamento no MP e confirmar `external_reference=userId` |
| `credits`/`packageId` não resolvido | Log `BILLING_WEBHOOK_INVALID_CREDITS`; fallback depende de metadata/items | Sem crédito | Ver `metadata` e `additional_info` do payment; alinhar IDs com `BILLING_PACKAGES_JSON` |
| Divergência de IDs de pacote entre front e env | Front usa `pack_essential|pack_pro|pack_expert`; `.env.example` traz `pack_single|pack_basic|pack_pro` | Erro no checkout ou resolução de crédito | Comparar runtime de `BILLING_PACKAGES_JSON` com IDs usados no front |
| Falha ao gravar/usar tabela de transações | `TABLE_TRANSACTIONS` incorreta/permissão AWS | Pode quebrar idempotência/processamento | Checar nome real da tabela, IAM e logs de `PutCommand/UpdateCommand` |
| Falha em `usersService.addCredits` | `ConditionExpression` exige usuário existente | Webhook processado sem incremento de saldo | Validar existência do usuário (`id = external_reference`) e logs de erro |
| Delay entre webhook e polling do front | `/planos/sucesso` tenta por ~2.8s além da chamada inicial | Usuário não vê crédito imediatamente, embora credite depois | Testar com atraso simulado; conferir saldo direto em `GET /users/me/credits` após alguns segundos |


## 5) Variáveis de ambiente críticas (produção)

- `MERCADO_PAGO_ACCESS_TOKEN`
- `BILLING_WEBHOOK_URL` (deve ser URL **pública HTTPS** da API)
- `BILLING_PACKAGES_JSON` (alinhado com IDs do front)
- `TABLE_TRANSACTIONS`
- `TABLE_USERS`
- `FRONTEND_URL`
- `API_URL` / `BACKEND_URL` / `APP_URL` (fallback para webhook)
- `NEXT_PUBLIC_API_URL` (front chamando a API correta)


## 6) Checklist rápido de validação em produção

1. Confirmar preferência criada com `notification_url` pública e válida.
2. Confirmar webhook configurado/entregue no Mercado Pago (HTTP 200 no endpoint).
3. Registrar log do payload recebido no `POST /billing/webhook` (temporariamente).
4. Verificar se `type=payment` e `paymentId` estão sendo extraídos.
5. Confirmar `Payment.get(id).status === approved`.
6. Confirmar `external_reference` preenchido com `userId`.
7. Confirmar `BILLING_PACKAGES_JSON` contém os `packageId` usados pelo front.
8. Validar escrita em `transactions` e atualização em `users`.
9. Consultar `GET /users/me/credits` após o pagamento para confirmar atualização real.


## 7) Observações importantes para seu caso

- Pelo seu relato (checkout abre, paga, redireciona sucesso, mas sem crédito), as hipóteses mais fortes são:
  1. webhook não chegando (URL/infra),
  2. webhook chegando sem `type/id` válido,
  3. inconsistência entre `packageId` do front e `BILLING_PACKAGES_JSON` ativo em produção,
  4. falha de gravação em `transactions` ou em `addCredits`.

- Existe indício de risco de divergência de pacote:
  - Front: `pack_essential`, `pack_pro`, `pack_expert`.
  - `.env.example`: `pack_single`, `pack_basic`, `pack_pro`.

Se em produção o JSON estiver no formato antigo, o crédito pode não resolver corretamente para alguns planos.
