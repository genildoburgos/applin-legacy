# Spec: Opcoes de Desbloqueio no Canvas do Applin

## Contexto

Hoje o Applin funciona como um micro-SaaS transacional: o usuario gera a analise e a previa gratuitamente no `/canvas` e, se gostar, paga uma vez para desbloquear os arquivos finais.

O fluxo atual esta centrado em um unico desbloqueio de aproximadamente R$ 19, com entrega de PDF, DOCX e relatorio completo. A API ja possui parte da estrutura de billing em `apps/api/src/core/billing`, incluindo checkout publico, webhooks Mercado Pago/Stripe, transacao, status de pedido e entrega automatica.

O objetivo desta spec e evoluir o produto para um catalogo simples de ofertas, sem bloquear a implementacao pela ausencia atual do gerador de carta de apresentacao e roteiro de entrevista.

## Objetivo da primeira versao

Implementar duas opcoes reais de desbloqueio:

| Oferta | Preco BR | Entrega | Papel no funil |
|---|---:|---|---|
| `PDF_ONLY` | R$ 9,90 | Curriculo final em PDF | Entrada/downsell para quem quer resolver rapido |
| `COMPLETE` | R$ 19,00 | PDF + DOCX + relatorio completo | Oferta principal, deve ser a opcao padrao |

Preparar a arquitetura para uma terceira oferta futura:

| Oferta futura | Preco sugerido | Entrega futura | Status |
|---|---:|---|---|
| `PRO_INTERVIEW` | R$ 29,00 ou R$ 37,00 | Tudo do completo + carta de apresentacao + roteiro de entrevista | Nao implementar entrega agora; apenas reservar modelo/tipo se fizer sentido |

## Principios de produto

1. Nao chamar de "plano" na UI, pois o Applin nao e assinatura.
2. Usar termos como "opcao de desbloqueio", "formato final" ou "escolha o que deseja baixar".
3. Antes da geracao gratuita, mostrar apenas uma frase leve:

   > A analise e a previa sao gratis. Se gostar, desbloqueie a versao final a partir de R$ 9,90. Sem assinatura.

4. Nao obrigar o usuario a escolher oferta antes de ver valor.
5. Depois da geracao, no card principal do resultado/paywall, renderizar um seletor de oferta.
6. `COMPLETE` deve vir selecionado por padrao e destacado como "Mais escolhido".
7. `PDF_ONLY` deve ter disclaimer claro: inclui apenas o PDF, nao inclui DOCX nem relatorio completo.
8. Preservar o modelo transacional: pagamento unico, sem cadastro, sem recorrencia.

## Escopo API

Arquivos provaveis para investigar primeiro:

- `apps/api/src/core/billing`
- DTOs de `public-checkout`
- servico de criacao de checkout Mercado Pago
- servico de criacao de checkout Stripe
- entidade/modelo/tabela de transacoes
- fluxo de webhook que chama a entrega do produto
- servico de entrega, hoje provavelmente responsavel por gerar PDF, DOCX e enviar e-mail
- templates de e-mail transacional de entrega
- monitoring/admin, se existir exibicao de valor, pacote ou receita por transacao

### 1. Criar enum de oferta

Adicionar um tipo unico para representar o que o usuario comprou:

```ts
export enum UnlockOfferCode {
  PDF_ONLY = 'PDF_ONLY',
  COMPLETE = 'COMPLETE',
  PRO_INTERVIEW = 'PRO_INTERVIEW',
}
```

Se a base ja usa nomes como `pack_trial`, `pack_popular`, `pack_elite`, avaliar compatibilidade. A recomendacao para o novo fluxo e usar nomes semanticos ligados a entrega, nao nomes de marketing.

Mapeamento possivel para legado:

| Legado possivel | Novo |
|---|---|
| `pack_trial` | `PDF_ONLY` |
| `pack_popular` | `COMPLETE` |
| `pack_elite` | `PRO_INTERVIEW` |

### 2. Criar catalogo central de ofertas

Evitar preco espalhado em condicionais. Criar um catalogo no billing, por exemplo:

```ts
type UnlockOffer = {
  code: UnlockOfferCode;
  label: string;
  amountBRL: number;
  amountCentsBRL: number;
  includedArtifacts: Array<'pdf' | 'docx' | 'ats_report' | 'cover_letter' | 'interview_script'>;
  enabled: boolean;
};
```

Catalogo inicial:

```ts
PDF_ONLY: {
  amountBRL: 9.9,
  amountCentsBRL: 990,
  includedArtifacts: ['pdf'],
  enabled: true,
}

COMPLETE: {
  amountBRL: 19,
  amountCentsBRL: 1900,
  includedArtifacts: ['pdf', 'docx', 'ats_report'],
  enabled: true,
}

PRO_INTERVIEW: {
  amountBRL: 29,
  amountCentsBRL: 2900,
  includedArtifacts: ['pdf', 'docx', 'ats_report', 'cover_letter', 'interview_script'],
  enabled: false,
}
```

Variaveis de ambiente sugeridas, se o projeto ja usa env para preco:

- `BILLING_OFFER_PDF_ONLY_PRICE_BRL=9.90`
- `BILLING_OFFER_COMPLETE_PRICE_BRL=19.00`
- `BILLING_OFFER_PRO_INTERVIEW_PRICE_BRL=29.00`

Manter `BILLING_MICRO_SAAS_PRICE` como fallback legado para `COMPLETE`, para nao quebrar deploy.

### 3. Atualizar payload de checkout

Endpoint atual:

- `POST /billing/public-checkout`

Adicionar campo opcional:

```json
{
  "offerCode": "PDF_ONLY"
}
```

Regras:

1. Se `offerCode` nao for enviado, assumir `COMPLETE`.
2. Validar se a oferta existe e esta habilitada.
3. Rejeitar `PRO_INTERVIEW` enquanto `enabled=false`, retornando erro 400 com mensagem controlada.
4. Salvar `offerCode`, `offerLabel`, `amount`, `currency` e `includedArtifacts` na transacao.
5. Enviar `offerCode` tambem nos metadados do Mercado Pago/Stripe para webhook e conciliacao.

Exemplo de payload completo:

```json
{
  "email": "cliente@email.com",
  "resumeId": "resume_uuid",
  "publicEditToken": "token",
  "returnUrl": "/canvas",
  "billingRegion": "BR",
  "offerCode": "COMPLETE",
  "utmSource": "facebook",
  "utmMedium": "group_share",
  "utmCampaign": "story_publico_geral",
  "utmContent": "fb_v2",
  "uiLanguage": "pt"
}
```

### 4. Checkout Mercado Pago e Stripe

Ao criar preferencia/sessao:

1. O titulo do item deve refletir a oferta:
   - `PDF_ONLY`: `Applin - Curriculo final em PDF`
   - `COMPLETE`: `Applin - Curriculo completo + relatorio ATS`
2. O valor deve vir do catalogo da API, nao do frontend.
3. O frontend pode exibir preco, mas a API e a fonte de verdade.
4. Incluir `offerCode` em `metadata`, `external_reference` ou campo equivalente ja usado pelo projeto.

### 5. Webhook e entrega por oferta

No fluxo de pagamento aprovado, a API deve entregar artefatos conforme `includedArtifacts`.

Regras por oferta:

#### `PDF_ONLY`

- Gerar/renderizar PDF final.
- Subir PDF no S3.
- Nao gerar DOCX.
- Nao enviar link DOCX.
- Nao desbloquear relatorio completo no retorno de pedido, a menos que o codigo atual exija uma flag mais simples. Se for inviavel separar no backend agora, separar pelo menos na UI e no e-mail, mas registrar como debito tecnico.
- E-mail de entrega deve dizer explicitamente: "Seu curriculo em PDF esta pronto".

#### `COMPLETE`

- Manter comportamento atual:
  - gerar PDF;
  - gerar DOCX;
  - liberar relatorio completo;
  - enviar e-mail com PDF + DOCX + acesso/links do relatorio conforme implementacao atual.

#### `PRO_INTERVIEW`

- Nao entregar ainda.
- Se for exposto apenas como teaser visual no frontend, nao permitir checkout.
- Se o agent decidir incluir no catalogo da API, manter `enabled=false`.

### 6. Status do pedido

Endpoint atual:

- `GET /billing/public-order/:orderId`

Adicionar/retornar campos:

```json
{
  "offerCode": "PDF_ONLY",
  "offerLabel": "PDF Essencial",
  "amount": 9.9,
  "currency": "BRL",
  "includedArtifacts": ["pdf"],
  "downloadUrl": "https://...",
  "docxUrl": null,
  "reportUnlocked": false
}
```

Para `COMPLETE`:

```json
{
  "offerCode": "COMPLETE",
  "includedArtifacts": ["pdf", "docx", "ats_report"],
  "downloadUrl": "https://...",
  "docxUrl": "https://...",
  "reportUnlocked": true
}
```

### 7. Banco/transacao

Persistir pelo menos:

- `offerCode`
- `offerLabel`
- `amount`
- `currency`
- `includedArtifacts`

Se o schema for DynamoDB, adicionar campos de forma backward-compatible. Transacoes antigas sem `offerCode` devem ser tratadas como `COMPLETE`.

### 8. E-mails

Atualizar e-mail de entrega para ser sensivel a oferta:

| Oferta | Assunto sugerido | Conteudo |
|---|---|---|
| `PDF_ONLY` | `Seu curriculo em PDF esta pronto` | Link para PDF e disclaimer de que essa opcao nao inclui DOCX/relatorio completo |
| `COMPLETE` | `Seu curriculo completo esta pronto` | Links PDF + DOCX + relatorio completo |

Atualizar e-mails de recuperacao de paywall com cuidado:

- Continuar reforcando a oferta principal de R$ 19 se o usuario nao escolheu nada.
- Se o usuario iniciou checkout de `PDF_ONLY`, pode recuperar com "finalizar o PDF por R$ 9,90".
- Se o usuario iniciou checkout de `COMPLETE`, recuperar com "baixar PDF + DOCX + relatorio por R$ 19".

### 9. Admin, metricas e analytics

Se existir tracking de checkout/pagamento:

Eventos recomendados:

- `checkout_started`
  - `offer_code`
  - `offer_price`
  - `offer_currency`
- `payment_approved`
  - `offer_code`
  - `offer_price`
  - `payment_method`
- `paywall_offer_selected`
  - `from_offer_code`
  - `to_offer_code`

Painel admin/transacoes:

- Exibir `offerCode` ou nome da oferta.
- Receita deve usar `amount` salvo na transacao.
- Filtros futuros por oferta sao desejaveis, mas nao obrigatorios na primeira versao.

## Escopo Frontend

Arquivos provaveis para investigar primeiro:

- `apps/front/src/components/canvas`
- `CanvasFlow.tsx`
- componentes do card de resultado/paywall
- componentes de preco/checkout
- hook `useBillingRegion`
- utilitarios de UTM/sessionStorage
- tipos de resposta de billing/order
- traducoes i18n do canvas, se existirem

### 1. Mensagem antes da geracao

Na etapa onde o usuario informa vaga e e-mail, adicionar uma frase discreta perto do CTA de gerar:

> A analise e a previa sao gratis. Se gostar, desbloqueie a versao final a partir de R$ 9,90. Sem assinatura.

Essa frase nao deve parecer tabela de preco nem paywall antecipado.

### 2. Seletor de oferta pos-geracao

No topo do card principal de resultado/paywall, adicionar um segmented control:

| Opcao | Label curto | Selo |
|---|---|---|
| `PDF_ONLY` | `PDF R$ 9,90` | `Mais economico` |
| `COMPLETE` | `Completo R$ 19` | `Mais escolhido` |
| `PRO_INTERVIEW` | `Kit entrevista R$ 29` | `Em breve` ou oculto |

Recomendacao para primeira versao:

1. Mostrar apenas `PDF_ONLY` e `COMPLETE` como compraveis.
2. Selecionar `COMPLETE` por padrao.
3. Se `PRO_INTERVIEW` aparecer, deve estar desabilitado com texto "Em breve", sem checkout.

### 3. Conteudo dinamico por oferta

Quando `PDF_ONLY` estiver selecionado:

- CTA: `Desbloquear PDF por R$ 9,90`
- Lista de beneficios:
  - `Curriculo final em PDF`
  - `Formato limpo para ATS`
  - `Pagamento unico`
- Disclaimer:
  - `Esta opcao inclui apenas o PDF final. Nao inclui DOCX editavel nem relatorio completo.`
- Preview/botoes:
  - Mostrar apenas area relacionada ao curriculo/PDF.
  - Ocultar ou manter bloqueado relatorio completo.
  - Ocultar botao DOCX.

Quando `COMPLETE` estiver selecionado:

- CTA: `Desbloquear completo por R$ 19`
- Lista de beneficios:
  - `PDF final otimizado`
  - `DOCX editavel`
  - `Relatorio ATS completo`
  - `Pagamento unico`
- Preview/botoes:
  - Manter comportamento atual do canvas.
  - Relatorio e curriculo continuam visiveis conforme paywall seletivo atual.

Quando `PRO_INTERVIEW` estiver selecionado/desabilitado:

- Nao disparar checkout.
- CTA desabilitado: `Kit entrevista em breve`
- Texto: `Estamos preparando carta de apresentacao e roteiro de entrevista para este curriculo.`

### 4. Checkout no frontend

Ao clicar no CTA, enviar `offerCode` no payload de `POST /billing/public-checkout`.

Exemplo:

```ts
await createPublicCheckout({
  email,
  resumeId,
  publicEditToken,
  returnUrl,
  billingRegion,
  offerCode: selectedOfferCode,
  ...utmParams,
});
```

Regras:

1. Nao confiar no preco do frontend para cobranca.
2. Usar preco do frontend apenas para texto visual.
3. Persistir `selectedOfferCode` no estado do canvas/localStorage para restaurar apos reload/retorno do checkout.
4. Se houver recuperacao por `resumeId` + `token`, default continua `COMPLETE`.

### 5. Estado e persistencia

Adicionar ao estado do canvas:

```ts
selectedOfferCode: 'PDF_ONLY' | 'COMPLETE' | 'PRO_INTERVIEW';
```

Default:

```ts
selectedOfferCode = 'COMPLETE';
```

Persistir junto com o estado existente do canvas, provavelmente em `applin_canvas_resume_state`.

### 6. Internacionalizacao

Se o canvas usa i18n, adicionar chaves para `pt`, `en`, `es`.

Prioridade minima:

- Portugues completo.
- Ingles/espanhol podem ter fallback simples se o projeto ainda nao estiver com copy final.

Labels PT sugeridos:

- `Escolha o que deseja desbloquear`
- `PDF Essencial`
- `Completo`
- `Mais escolhido`
- `Mais economico`
- `Pagamento unico. Sem assinatura.`
- `Desbloquear PDF por R$ 9,90`
- `Desbloquear completo por R$ 19`

### 7. UX visual

O componente deve ser simples e denso:

- segmented control ou cards pequenos, nao tabela grande;
- `COMPLETE` com destaque visual moderado;
- evitar poluir o resultado;
- mobile-first: botoes devem caber em telas pequenas;
- nao usar "plano mensal", "assinatura" ou linguagem de recorrencia.

## Fora de escopo nesta primeira versao

- Gerar carta de apresentacao.
- Gerar roteiro de entrevista.
- Cobrar `PRO_INTERVIEW`.
- Refatorar todo billing para subscriptions.
- Criar login/area de usuario.
- Alterar gateways de pagamento.
- Mudar precificacao internacional em profundidade, a menos que o catalogo ja suporte isso facilmente.

## Criterios de aceite

1. Antes da geracao, o canvas informa que o desbloqueio comeca em R$ 9,90.
2. Depois da geracao, o card de resultado permite escolher `PDF_ONLY` ou `COMPLETE`.
3. `COMPLETE` e a opcao padrao.
4. O CTA muda de texto e preco conforme a oferta selecionada.
5. O checkout recebe `offerCode`.
6. A API valida `offerCode` e calcula o preco no backend.
7. Transacoes antigas sem `offerCode` continuam funcionando como `COMPLETE`.
8. Pagamento de `PDF_ONLY` entrega apenas PDF.
9. Pagamento de `COMPLETE` mantem entrega atual PDF + DOCX + relatorio.
10. E-mail de entrega respeita a oferta comprada.
11. Status do pedido retorna `offerCode` e artefatos incluidos.
12. Eventos de checkout/pagamento incluem `offer_code`.

## Plano de implementacao sugerido

1. Mapear billing atual em `apps/api/src/core/billing`.
2. Criar enum/catalogo de ofertas na API.
3. Adicionar `offerCode` ao DTO de checkout com default `COMPLETE`.
4. Salvar oferta e valor na transacao.
5. Atualizar criacao de checkout Mercado Pago/Stripe para usar o catalogo.
6. Atualizar webhook/entrega para gerar artefatos por oferta.
7. Atualizar status de pedido.
8. Atualizar e-mails transacionais.
9. Criar tipos/constantes de ofertas no frontend.
10. Adicionar frase pre-geracao no canvas.
11. Adicionar seletor pos-geracao no card de resultado.
12. Enviar `offerCode` no checkout e persistir selecao.
13. Atualizar analytics.
14. Testar fluxo `PDF_ONLY`, `COMPLETE`, retorno de pedido e transacao antiga.

## Testes recomendados

### API

- `public-checkout` sem `offerCode` cria checkout `COMPLETE`.
- `public-checkout` com `PDF_ONLY` cobra 990 centavos/BRL.
- `public-checkout` com `COMPLETE` cobra 1900 centavos/BRL.
- `public-checkout` com oferta invalida retorna 400.
- `public-checkout` com `PRO_INTERVIEW` desabilitado retorna 400 ou nao aparece no frontend.
- Webhook de `PDF_ONLY` nao gera/retorna DOCX.
- Webhook de `COMPLETE` preserva comportamento atual.
- `public-order` retorna artefatos coerentes com oferta.

### Frontend

- Frase "a partir de R$ 9,90" aparece antes da geracao.
- `COMPLETE` vem selecionado por padrao apos a geracao.
- Alternar para `PDF_ONLY` muda CTA, beneficios e disclaimer.
- Alternar para `COMPLETE` restaura CTA e visualizacao completa.
- Checkout envia `offerCode` correto.
- Estado sobrevive a reload.
- Mobile nao quebra layout do seletor.

## Prompt para passar ao agent

Use o arquivo `docs/applin-offers-pdf-completo-spec.md` como contexto principal.

Implemente no Applin a primeira versao das opcoes de desbloqueio do canvas:

- `PDF_ONLY` por R$ 9,90, entregando apenas o PDF final;
- `COMPLETE` por R$ 19,00, mantendo a entrega atual de PDF + DOCX + relatorio completo;
- deixe `COMPLETE` como opcao padrao;
- prepare o modelo para `PRO_INTERVIEW`, mas nao implemente carta de apresentacao nem roteiro de entrevista agora.

Comece pela API em `apps/api/src/core/billing`: crie um catalogo/enum de ofertas, adicione `offerCode` ao `POST /billing/public-checkout`, calcule o preco no backend, persista a oferta na transacao, envie a oferta para Mercado Pago/Stripe, ajuste webhook/entrega/status do pedido/e-mail conforme os artefatos incluidos. Mantenha compatibilidade com transacoes antigas sem `offerCode`, tratando-as como `COMPLETE`.

Depois atualize o frontend em `apps/front/src/components/canvas`: adicione a frase pre-geracao "A analise e a previa sao gratis. Se gostar, desbloqueie a versao final a partir de R$ 9,90. Sem assinatura."; no card de resultado/paywall, adicione um seletor de opcoes de desbloqueio com `PDF_ONLY` e `COMPLETE`; mude CTA, beneficios, disclaimer e botoes de preview conforme a opcao; envie `offerCode` no checkout; persista `selectedOfferCode` no estado do canvas.

Inclua testes unitarios/integracao relevantes para billing e ao menos validacoes basicas do fluxo visual/estado no frontend. Nao refatore escopos fora desta spec.
