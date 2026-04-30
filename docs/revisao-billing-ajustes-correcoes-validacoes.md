# Revisão do Modelo de Billing — Ajustes, Correções e Validações para MVP

## Contexto

Este documento consolida a avaliação do modelo atual de billing integrado ao Mercado Pago, com foco em dois problemas principais:

1. Inconsistência na validação do `secret` do webhook.
2. Ausência de redirecionamento após pagamento em ambiente hospedado.

Também considera o arquivo `C:\Users\GenildoBurgosBarros\Documents\Documentacao\applin\docs\template\app\server\mercado-pago\handle-payment.js, ` como referência de processamento pós-pagamento, embora ele não resolva diretamente o problema de redirect.

---

## Resumo Executivo

O modelo atual está bem estruturado para um MVP, pois já possui:

- Criação de preferência de pagamento no Mercado Pago.
- Associação do pagamento ao usuário via `external_reference`.
- Recebimento de webhook público.
- Consulta do pagamento diretamente na API do Mercado Pago antes de creditar.
- Validação de status `approved`.
- Idempotência no registro da transação.
- Aplicação atômica dos créditos no DynamoDB.

Os principais riscos identificados estão relacionados a:

- Configuração incorreta de ambiente.
- Falta de logs efetivos.
- Uso inseguro do skip de secret em produção.
- Possível `FRONTEND_URL` incorreto ou ausente na hospedagem.
- Dependência excessiva do redirect do Mercado Pago para confirmar sucesso ao usuário.

---

# 1. Problema 1 — Webhook Secret

## Situação Atual

O controller exige um `BILLING_WEBHOOK_SECRET` configurado. Caso ele não exista, a requisição do webhook é rejeitada com `UnauthorizedException`.

A validação atual aceita o secret de duas formas:

- Query string:

```txt
/billing/webhook?secret=SEU_SECRET
```

- Header:

```txt
x-webhook-secret: SEU_SECRET
```

O service já adiciona automaticamente o secret na `notification_url`, caso `BILLING_WEBHOOK_SECRET` esteja configurado.

---

## Problema Identificado

Você está considerando ativar o skip da leitura do secret para o MVP porque os pagamentos não funcionam quando o secret está ativo.

Embora seu código faça validações adicionais — como buscar o pagamento diretamente no Mercado Pago e só creditar quando o status é `approved` — deixar o webhook sem proteção em produção não é recomendado.

Sem secret, qualquer pessoa pode chamar o endpoint:

```txt
POST /billing/webhook
```

Isso pode gerar:

- Tentativas falsas de processamento.
- Ruído nos logs.
- Chamadas desnecessárias para a API do Mercado Pago.
- Possível custo operacional.
- Dificuldade para auditar eventos reais.
- Superfície de ataque desnecessária.

---

## Recomendação

Permitir skip de secret apenas fora de produção.

### Ajuste recomendado no controller

```ts
private assertWebhookSecret(
  req: Request,
  query: Record<string, string | string[] | undefined>,
  requestId: string | undefined,
): void {
  const skipSecret =
    process.env.BILLING_WEBHOOK_SKIP_SECRET === 'true' &&
    process.env.NODE_ENV !== 'production';

  if (skipSecret) {
    this.trace('BILLING_WEBHOOK_SECRET_SKIPPED', {
      requestId,
      route: req.originalUrl ?? req.url,
    });
    return;
  }

  const configuredSecret = process.env.BILLING_WEBHOOK_SECRET?.trim();

  if (!configuredSecret) {
    this.trace('BILLING_WEBHOOK_SECRET_NOT_CONFIGURED', {
      requestId,
      route: req.originalUrl ?? req.url,
    });

    throw new UnauthorizedException('Webhook secret is not configured');
  }

  const tokenFromQuery = this.pickString(query.secret);

  const headerValue = req.headers['x-webhook-secret'];
  const tokenFromHeader = this.pickString(headerValue);

  const providedSecret = tokenFromQuery ?? tokenFromHeader;

  if (!providedSecret || !this.secureEquals(providedSecret, configuredSecret)) {
    this.trace('BILLING_WEBHOOK_SECRET_INVALID', {
      requestId,
      hasQuerySecret: Boolean(tokenFromQuery),
      hasHeaderSecret: Boolean(tokenFromHeader),
    });

    throw new UnauthorizedException('Invalid webhook signature');
  }
}
```

---

## Variáveis recomendadas

### Desenvolvimento

```env
NODE_ENV=development
BILLING_WEBHOOK_SKIP_SECRET=true
BILLING_WEBHOOK_SECRET=dev_secret
```

### Produção

```env
NODE_ENV=production
BILLING_WEBHOOK_SKIP_SECRET=false
BILLING_WEBHOOK_SECRET=secret_longo_aleatorio
```

---

## Possíveis causas da inconsistência atual

### 1. Secret antigo dentro da `BILLING_WEBHOOK_URL`

Evite configurar assim:

```env
BILLING_WEBHOOK_URL=https://api.seudominio.com/billing/webhook?secret=secret_antigo
BILLING_WEBHOOK_SECRET=secret_novo
```

Use assim:

```env
BILLING_WEBHOOK_URL=https://api.seudominio.com/billing/webhook
BILLING_WEBHOOK_SECRET=secret_novo
```

O código deve anexar o secret automaticamente.

---

### 2. URL do webhook apontando para domínio errado

Evite:

```env
BILLING_WEBHOOK_URL=https://seudominio.com/billing/webhook
```

Se `seudominio.com` for o frontend.

Use:

```env
BILLING_WEBHOOK_URL=https://api.seudominio.com/billing/webhook
```

---

### 3. Secret com espaço ou quebra de linha

Evite copiar secrets com espaço no final:

```env
BILLING_WEBHOOK_SECRET=abc123 
```

Recomendado:

```env
BILLING_WEBHOOK_SECRET=abc123
```

O código já usa `.trim()`, mas ainda assim é melhor manter o ambiente limpo.

---

# 2. Problema 2 — Redirect após pagamento

## Situação Atual

O service cria a preferência com:

```ts
auto_return: returnUrls.success.includes('localhost') ? undefined : 'approved',
back_urls: returnUrls,
```

E monta as URLs assim:

```ts
private resolveCheckoutReturnUrls(): CheckoutReturnUrls {
  const frontendBaseUrl =
    process.env.FRONTEND_URL ??
    process.env.GOOGLE_AUTH_SUCCESS_REDIRECT_URL ??
    'http://localhost:3001';

  return {
    success: new URL('/planos/sucesso', frontendBaseUrl).toString(),
    failure: new URL('/planos/falha', frontendBaseUrl).toString(),
    pending: new URL('/planos/pendente', frontendBaseUrl).toString(),
  };
}
```

---

## Diagnóstico Principal

O problema mais provável é que `FRONTEND_URL` não está configurado corretamente na hospedagem.

Se `FRONTEND_URL` estiver ausente, o código pode cair em:

```env
GOOGLE_AUTH_SUCCESS_REDIRECT_URL
```

ou em:

```txt
http://localhost:3001
```

Se a URL de sucesso contiver `localhost`, o código remove o `auto_return`:

```ts
auto_return: returnUrls.success.includes('localhost') ? undefined : 'approved'
```

Resultado: o Mercado Pago pode concluir o pagamento, mas não redirecionar automaticamente o usuário.

---

## Correção recomendada

### Configurar explicitamente o frontend em produção

```env
FRONTEND_URL=https://seudominio.com
```

Exemplo completo:

```env
NODE_ENV=production

FRONTEND_URL=https://seudominio.com
API_URL=https://api.seudominio.com

BILLING_WEBHOOK_URL=https://api.seudominio.com/billing/webhook
BILLING_WEBHOOK_SECRET=secret_longo_aleatorio
```

---

## Validação obrigatória em produção

Recomenda-se impedir que o sistema rode em produção usando `localhost`.

### Ajuste recomendado

```ts
private resolveCheckoutReturnUrls(): CheckoutReturnUrls {
  const frontendBaseUrl =
    process.env.FRONTEND_URL ??
    process.env.GOOGLE_AUTH_SUCCESS_REDIRECT_URL ??
    'http://localhost:3001';

  if (
    process.env.NODE_ENV === 'production' &&
    frontendBaseUrl.includes('localhost')
  ) {
    throw new InternalServerErrorException(
      'FRONTEND_URL must be configured in production',
    );
  }

  return {
    success: new URL('/planos/sucesso', frontendBaseUrl).toString(),
    failure: new URL('/planos/falha', frontendBaseUrl).toString(),
    pending: new URL('/planos/pendente', frontendBaseUrl).toString(),
  };
}
```

---

## Resultado esperado na preferência criada

A preferência enviada ao Mercado Pago deve conter algo equivalente a:

```json
{
  "back_urls": {
    "success": "https://seudominio.com/planos/sucesso",
    "failure": "https://seudominio.com/planos/falha",
    "pending": "https://seudominio.com/planos/pendente"
  },
  "auto_return": "approved"
}
```

---

# 3. Validações no Frontend

## Redirecionamento para o checkout

O frontend deve usar o `initPoint` retornado pelo backend.

Exemplo recomendado:

```ts
const response = await api.post('/billing/checkout', {
  packageId,
});

window.location.href = response.data.initPoint;
```

Evite, para MVP:

- Abrir o checkout em popup.
- Usar iframe.
- Tentar navegar com router interno.
- Interceptar o redirect do Mercado Pago.

O fluxo mais seguro para MVP é redirecionamento completo da página.

---

## Página de sucesso

A página `/planos/sucesso` não deve assumir que o crédito já foi aplicado apenas porque o usuário voltou para ela.

O ideal é:

1. Exibir mensagem de pagamento recebido/processando.
2. Consultar o backend para atualizar o status do usuário ou histórico.
3. Mostrar os créditos somente depois que o webhook processar o pagamento.

Exemplo de comportamento:

```txt
Pagamento aprovado.
Estamos atualizando seus créditos.
Caso eles ainda não apareçam, aguarde alguns segundos e atualize a página.
```

---

## Página pendente

A página `/planos/pendente` deve informar que o pagamento ainda está aguardando confirmação.

Exemplo:

```txt
Seu pagamento está pendente.
Assim que for confirmado, seus créditos serão liberados automaticamente.
```

---

## Página de falha

A página `/planos/falha` deve permitir tentar novamente.

Exemplo:

```txt
Não foi possível concluir o pagamento.
Você pode tentar novamente ou escolher outro método de pagamento.
```

---

# 4. Ajuste de Logs

## Problema Atual

Os métodos `trace` estão vazios no controller e no service:

```ts
private trace(event: string, data: Record<string, unknown>): void {
}
```

Isso dificulta muito o diagnóstico em produção.

---

## Correção recomendada

### No service

```ts
private trace(event: string, data: Record<string, unknown>): void {
  this.logger.log(
    JSON.stringify({
      event,
      ...data,
    }),
  );
}
```

### No controller

Se o controller não tiver `Logger`, adicione:

```ts
import { Logger } from '@nestjs/common';
```

E dentro da classe:

```ts
private readonly logger = new Logger(BillingController.name);
```

Depois:

```ts
private trace(event: string, data: Record<string, unknown>): void {
  this.logger.log(
    JSON.stringify({
      event,
      ...data,
    }),
  );
}
```

---

## Logs importantes para adicionar

### Antes de criar a preferência

```ts
this.logger.log(
  JSON.stringify({
    event: 'CHECKOUT_RETURN_URLS_RESOLVED',
    userId,
    packageId,
    returnUrls,
    notificationUrl,
    autoReturn: returnUrls.success.includes('localhost')
      ? undefined
      : 'approved',
  }),
);
```

---

### Depois de criar a preferência

```ts
this.logger.log(
  JSON.stringify({
    event: 'CHECKOUT_PREFERENCE_CREATED',
    userId,
    packageId,
    preferenceId: created.id,
    initPoint: created.init_point,
  }),
);
```

---

### Ao receber webhook

```ts
this.logger.log(
  JSON.stringify({
    event: 'BILLING_WEBHOOK_REQUEST',
    requestId,
    type,
    paymentId,
    route: req.originalUrl ?? req.url,
  }),
);
```

---

# 5. Validações de Ambiente

Adicione uma validação centralizada para impedir erro silencioso.

## Exemplo de validação no startup

```ts
private validateBillingEnvironment(): void {
  const requiredVars = [
    'MERCADO_PAGO_ACCESS_TOKEN',
    'BILLING_PACKAGES_JSON',
    'FRONTEND_URL',
    'API_URL',
    'BILLING_WEBHOOK_SECRET',
  ];

  if (process.env.NODE_ENV === 'production') {
    for (const variable of requiredVars) {
      if (!process.env[variable]) {
        throw new InternalServerErrorException(
          `${variable} must be configured in production`,
        );
      }
    }

    if (process.env.FRONTEND_URL?.includes('localhost')) {
      throw new InternalServerErrorException(
        'FRONTEND_URL cannot use localhost in production',
      );
    }

    if (process.env.API_URL?.includes('localhost')) {
      throw new InternalServerErrorException(
        'API_URL cannot use localhost in production',
      );
    }

    if (process.env.BILLING_WEBHOOK_SKIP_SECRET === 'true') {
      throw new InternalServerErrorException(
        'BILLING_WEBHOOK_SKIP_SECRET cannot be true in production',
      );
    }
  }
}
```

Chame esse método no constructor do `BillingService`.

---

# 6. Webhook: pontos positivos do modelo atual

O modelo atual possui boas práticas importantes:

## Busca o pagamento direto no provedor

O webhook não confia apenas no payload recebido. Ele busca o pagamento no Mercado Pago:

```ts
paymentDataRaw = await paymentClient.get({
  id: payload.data.id,
});
```

Isso é correto.

---

## Só credita pagamento aprovado

```ts
if (paymentDataRaw.status !== 'approved') {
  return { received: true, credited: false };
}
```

Isso evita crédito indevido.

---

## Usa `external_reference` para identificar o usuário

```ts
const userId = paymentDataRaw.external_reference;
```

Isso é adequado para vincular pagamento ao usuário.

---

## Usa idempotência

```ts
ConditionExpression: 'attribute_not_exists(paymentId)'
```

Isso evita creditar duas vezes o mesmo pagamento.

---

## Usa transação no DynamoDB

```ts
new TransactWriteCommand({
  TransactItems: [...]
})
```

Isso reduz risco de inconsistência entre usuário e transação.

---

# 7. Ajuste recomendado para metadata

O arquivo `handle-payment.js` mostra um ponto importante: metadados do Mercado Pago podem voltar em `snake_case`.

Exemplo:

```js
const userEmail = metadata.user_email;
const testeId = metadata.teste_id;
```

No billing atual, isso já foi tratado parcialmente:

```ts
paymentDataRaw.metadata?.packageId ??
paymentDataRaw.metadata?.package_id
```

Recomendação: manter sempre compatibilidade com `camelCase` e `snake_case`.

---

## Sugestão adicional

Ao criar a preference, você pode enviar metadata já em snake_case para reduzir ambiguidade:

```ts
metadata: {
  package_id: packageId,
  credits: pkg.credits,
}
```

E manter leitura compatível:

```ts
const packageIdRaw =
  paymentDataRaw.metadata?.packageId ??
  paymentDataRaw.metadata?.package_id ??
  paymentDataRaw.additional_info?.items?.[0]?.id;
```

---

# 8. Fluxo recomendado para MVP

## Checkout

1. Usuário escolhe pacote.
2. Frontend chama:

```txt
POST /billing/checkout
```

3. Backend cria preference.
4. Backend retorna:

```json
{
  "initPoint": "https://www.mercadopago.com.br/checkout/...",
  "preferenceId": "..."
}
```

5. Frontend redireciona:

```ts
window.location.href = initPoint;
```

---

## Pagamento aprovado

1. Mercado Pago aprova o pagamento.
2. Mercado Pago chama:

```txt
POST https://api.seudominio.com/billing/webhook?secret=...
```

3. Backend busca pagamento na API do Mercado Pago.
4. Backend valida `status === "approved"`.
5. Backend identifica usuário via `external_reference`.
6. Backend cria transação se ainda não existir.
7. Backend aplica créditos.
8. Usuário é redirecionado para:

```txt
https://seudominio.com/planos/sucesso
```

9. Frontend consulta histórico ou dados do usuário para mostrar os créditos atualizados.

---

# 9. Checklist antes do lançamento

## Backend

- [ ] `MERCADO_PAGO_ACCESS_TOKEN` configurado.
- [ ] `BILLING_PACKAGES_JSON` válido.
- [ ] `FRONTEND_URL` configurado com domínio real.
- [ ] `API_URL` configurado com domínio real da API.
- [ ] `BILLING_WEBHOOK_URL` apontando para `/billing/webhook`.
- [ ] `BILLING_WEBHOOK_SECRET` configurado.
- [ ] `BILLING_WEBHOOK_SKIP_SECRET=false` em produção.
- [ ] `trace` implementado com logs reais.
- [ ] Webhook público sem `AuthGuard`, usando `@Public()`.
- [ ] DynamoDB com tabela `Transactions`.
- [ ] Índice `UserIdCreatedAtIndex` criado.
- [ ] Tabela `Users` com campo `credits`.

---

## Frontend

- [ ] Botão de compra chama `/billing/checkout`.
- [ ] Frontend usa `window.location.href = initPoint`.
- [ ] Página `/planos/sucesso` existe.
- [ ] Página `/planos/falha` existe.
- [ ] Página `/planos/pendente` existe.
- [ ] Página de sucesso não assume crédito imediato sem consultar backend.
- [ ] Usuário consegue atualizar ou recarregar dados após retorno.

---

## Mercado Pago

- [ ] Access token correto do ambiente usado.
- [ ] Conta de produção usada em produção.
- [ ] Conta de teste usada em sandbox.
- [ ] Webhook configurado ou `notification_url` enviado pela preference.
- [ ] URL pública da API acessível externamente.
- [ ] Certificado HTTPS válido.
- [ ] Pagamento de teste gera evento do tipo `payment`.
- [ ] Webhook retorna HTTP 200 para eventos válidos.

---

# 10. Ordem recomendada de correção

## Prioridade 1

Corrigir ambiente:

```env
FRONTEND_URL=https://seudominio.com
API_URL=https://api.seudominio.com
BILLING_WEBHOOK_URL=https://api.seudominio.com/billing/webhook
```

---

## Prioridade 2

Impedir skip de secret em produção:

```ts
const skipSecret =
  process.env.BILLING_WEBHOOK_SKIP_SECRET === 'true' &&
  process.env.NODE_ENV !== 'production';
```

---

## Prioridade 3

Implementar logs reais no `trace`.

---

## Prioridade 4

Validar se a preference está sendo criada com:

```json
{
  "auto_return": "approved"
}
```

---

## Prioridade 5

Validar o frontend usando:

```ts
window.location.href = response.data.initPoint;
```

---

# 11. Configuração final recomendada para produção

```env
NODE_ENV=production

FRONTEND_URL=https://seudominio.com
API_URL=https://api.seudominio.com

BILLING_WEBHOOK_URL=https://api.seudominio.com/billing/webhook
BILLING_WEBHOOK_SECRET=secret_longo_aleatorio
BILLING_WEBHOOK_SKIP_SECRET=false

MERCADO_PAGO_ACCESS_TOKEN=APP_USR-...

BILLING_PACKAGES_JSON={"starter":{"title":"Starter","credits":100,"price":19.9}}

TABLE_USERS=Users
TABLE_TRANSACTIONS=Transactions
TABLE_TRANSACTIONS_USER_CREATED_AT_INDEX=UserIdCreatedAtIndex
```

---

# 12. Conclusão

O modelo de billing está próximo de estar pronto para MVP.

A estrutura principal está correta. O que precisa ser ajustado antes do lançamento é:

1. Não usar skip de secret em produção.
2. Corrigir `FRONTEND_URL` na hospedagem.
3. Garantir que `auto_return: "approved"` esteja sendo enviado.
4. Implementar logs reais.
5. Garantir que o frontend redirecione usando `initPoint`.
6. Tratar a página de sucesso como confirmação visual, não como fonte final da verdade.
7. Usar webhook como fonte principal para creditar o usuário.

A maior chance do problema de redirect estar acontecendo é configuração incorreta de `FRONTEND_URL` ou fallback para `localhost`, o que faz o código remover o `auto_return`.

Para MVP, a solução recomendada é manter o fluxo atual, reforçar validações de ambiente e liberar skip de secret apenas em desenvolvimento.
