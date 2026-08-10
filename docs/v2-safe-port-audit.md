# Auditoria para porte seguro das capacidades V2

## Estado e escopo

- **SHA da `developer` usado como base:** `523fadd9c7cbf111e850ce1f16cf82c13bd68a34`.
- **Branch de trabalho:** `integration/v2-safe-port`.
- **Escopo desta etapa:** documentação e planejamento. Nenhum endpoint, entidade,
  componente, contrato, tradução ou comportamento foi alterado.

O snapshot disponibilizado para a auditoria não contém um remoto Git configurado
nem os refs dos PRs históricos. Por isso, o estudo dos PRs #145, #146 e #147 foi
feito a partir do inventário de commits, arquivos, contratos e limitações já
registrado em `docs/branch-consolidation-2026-08.md`, confrontado com a árvore e
os testes da `developer` acima. Os antigos diretórios `.kiro/specs/applin-v2/` e
`docs/applin-v2/` também não estão presentes neste snapshot; suas decisões
recuperáveis constam da mesma auditoria de consolidação. Nenhuma ausência foi
preenchida por suposição de implementação.

`developer` é a fonte de verdade. Em especial, esta auditoria não recomenda
merge, cherry-pick ou restauração integral de nenhum dos três PRs.

## Mapa PR → capacidade

| Fonte histórica | Capacidades encontradas | Arquivos/áreas históricas | Leitura para o porte seguro |
|---|---|---|---|
| PR #145 — `feature/v2-api` | criação de public draft; consulta de generation status; finalize draft; hashes de idempotência; estados `DRAFT`, `QUEUED`, `PROCESSING`, `COMPLETED` e `FAILED`; intenção `FREE`/`PAID`; fulfillment; token recuperável protegido com AES-GCM | DTOs de draft; `resume.entity`; `resume-extractions`; `resumes.controller`; `resumes.service`; teste V2; documento de criptografia | Fonte conceitual para evoluir o pipeline atual, não um segundo pipeline a ser ativado |
| PR #146 — `feature/v2-app-foundation` | app-auth passwordless; conta, challenge, sessão e guard; rotas request/verify/me | `apps/api/src/core/app-auth/**`; `apps/api/src/app.module.ts`; especificações V2 | Fundação incompleta e sem consumidor `/app`; deve ficar isolada do Canvas anônimo |
| PR #147 — `feature/v2-staging-validation` | agregação de API, app-auth e Canvas V2; recovery periódico de drafts abandonados; contratos e traduções de integração | resume; módulo raiz; recovery; `features/canvas/v2/**`; `CanvasFlow`; página do Canvas; landing; locales | Não é fonte independente. Serve como inventário e validação histórica, nunca como patch agregador |

O Canvas V2 associado à integração histórica incluía
`apps/front/src/features/canvas/v2/CanvasV2Onboarding.tsx`, sessão e cliente de
drafts. Seu onboarding simplificado não cobre toda a jornada hoje presente na
`developer`.

## Classificação das capacidades

| Capacidade obrigatória | Classe | Decisão |
|---|---|---|
| Public draft | **A — PORTADO** | `POST /resumes/public/drafts` persiste no agregado atual um draft `FREE`, com payload AES-256-GCM e token público armazenado somente como hash |
| Finalize draft | **C — ADAPTADO** | `POST /resumes/public/:id/finalize` faz a transição condicional para `QUEUED`, reutiliza o mesmo `id` na geração e não aciona billing |
| Generation status | **A — PORTADO** | `GET /resumes/public/:id/status`, protegido pelo token, expõe `DRAFT`, `QUEUED`, `PROCESSING`, `COMPLETED` ou `FAILED` |
| Idempotency | **A — PORTADO** | Criação usa identidade determinística protegida por HMAC e `PutCommand` condicional; finalize usa hash separado e `UpdateCommand` condicional |
| Recovery de drafts V2 | **C — ADAPTADO** | `GET /resumes/public/:id/recovery` recupera sob demanda identidade, token apresentado, estado persistido e resultado concluído; o scan periódico do PR #147 continua descartado |
| AES-GCM/token ou proteção equivalente | **C — ADAPTAR** | Manter o `publicEditToken` atual e definir proteção recuperável apenas se necessária. Exigir segredo/KMS versionado, rotação, autenticação do contexto e migração; nunca persistir token em claro |
| App-auth | **C — ADAPTADO** | Fundação passwordless isolada em `/app/auth`, com SES real, challenge e sessão com TTL, guard próprio e revogação; frontend `/app`, cookies e ownership continuam adiados |
| Canvas V2 | **D — NÃO PORTAR** | Não portar layout, onboarding nem substituição/flag de fluxo. Apenas ideias de contrato podem ser incorporadas ao Canvas atual |
| Offer step | **C — ADAPTAR** | O conceito comercial deve entrar, se necessário, no wizard/result atuais e usar catálogo/preços atuais; não importar a UI V2 |
| `FREE` | **B — JÁ EXISTE NA DEVELOPER** | O backend já representa `ResumePlan = FREE | PREMIUM`; harmonizar no futuro com status de geração sem criar uma taxonomia paralela |
| `PDF_ONLY` | **B — JÁ EXISTE NA DEVELOPER** | Oferta ativa no catálogo, checkout, controle de acesso e resultado atuais |
| `COMPLETE` | **B — JÁ EXISTE NA DEVELOPER** | Oferta padrão ativa no catálogo, checkout, controle de acesso e resultado atuais |
| Billing | **B — JÁ EXISTE NA DEVELOPER** | Preservar catálogo, preços por env, pedido público, polling, entrega e regras de acesso atuais |
| Mercado Pago | **B — JÁ EXISTE NA DEVELOPER** | Preservar checkout/webhook, validação, transações e idempotência de entrega atuais |
| Stripe | **B — JÁ EXISTE NA DEVELOPER** | Preservar checkout internacional, assinatura do webhook, metadados de oferta e entrega atuais |
| Result flow | **B — JÁ EXISTE NA DEVELOPER** | `ResultFlow` atual continua canônico, inclusive otimização, preview, relatório, ofertas, cupom, retorno e eventos |
| Analytics | **B — JÁ EXISTE NA DEVELOPER** | Manter eventos e parâmetros atuais; novos estados devem estender a taxonomia, não renomear eventos existentes |
| Persistence/localStorage | **B — JÁ EXISTE NA DEVELOPER** | Há sessão/draft com TTL, payload de recovery, pedido pendente e arquivo no IndexedDB; uma futura sincronização remota deve reconciliar, não apagar, esse comportamento |
| i18n | **B — JÁ EXISTE NA DEVELOPER** | PT/EN/ES e locale da rota são canônicos; não portar chaves V2 sem consumidor real |

## Arquivos potencialmente conflitantes

### API

- `apps/api/src/app.module.ts`
- `apps/api/src/core/resumes/entities/resume.entity.ts`
- `apps/api/src/core/resumes/entities/resume-extraction.entity.ts`
- `apps/api/src/core/resumes/resume-extractions.service.ts`
- `apps/api/src/core/resumes/resumes.controller.ts`
- `apps/api/src/core/resumes/resumes.service.ts`
- `apps/api/src/core/resumes/resumes.module.ts`
- `apps/api/src/core/billing/billing.controller.ts`
- `apps/api/src/core/billing/billing.service.ts`
- `apps/api/src/core/billing/stripe.service.ts`
- `apps/api/src/core/billing/catalog/offers.catalog.ts`

### Frontend

- `apps/front/src/components/canvas/CanvasFlow.tsx`
- `apps/front/src/components/canvas/ResultFlow.tsx`
- `apps/front/src/app/(pt)/canvas/page.tsx`
- `apps/front/src/features/canvas/domain/canvas.types.ts`
- `apps/front/src/features/canvas/generation/resume-generation.service.ts`
- `apps/front/src/features/canvas/session/canvas-session.service.ts`
- `apps/front/src/features/canvas/wizard/useCanvasDraft.ts`
- `apps/front/src/components/canvas/canvasRecovery.ts`
- `apps/front/src/lib/draftStorage.ts`
- `apps/front/src/lib/analytics.ts`
- `apps/front/src/lib/billing.ts`
- `apps/front/src/hooks/useCheckout.ts`
- `apps/front/src/hooks/useBillingRegion.ts`
- `apps/front/src/locales/pt/translation.json`
- `apps/front/src/locales/en/translation.json`
- `apps/front/src/locales/es/translation.json`

`apps/front/src/features/canvas/v2/CanvasV2Onboarding.tsx` não existe na árvore
atual e **não deve ser restaurado para substituir** `CanvasFlow.tsx`.

## Capacidades a portar ou adaptar

### Integrado nesta etapa

- criação idempotente de public draft no endpoint plural documentado pelo V2;
- finalização idempotente sem checkout pré-geração;
- estados persistidos `DRAFT`, `QUEUED`, `PROCESSING`, `COMPLETED` e `FAILED`;
- payload sensível cifrado com AES-256-GCM e token público persistido somente
  como SHA-256;
- manutenção do mesmo identificador entre draft e resume completo;
- compatibilidade integral do endpoint legado `POST /resumes/public/generate`.

O processamento iniciado após `QUEUED` continua no processo da API nesta
fundação. Recovery durável, fila, retry e DLQ permanecem adiados; portanto esta
etapa não declara resolvida a tolerância a restart entre `QUEUED` e
`PROCESSING`.

### Recovery resiliente integrado

O recovery foi implementado sob demanda, sem scheduler e sem polling interno da
API. `GET /resumes/public/:id/recovery`, autenticado por
`x-resume-edit-token`, devolve `resumeId`, `publicEditToken`, `status` e
`generationStatus`. Em `COMPLETED`, também devolve o mesmo resultado persistido
consumido pelo fluxo atual; em `FAILED`, devolve o erro estável. `DRAFT`,
`QUEUED` e `PROCESSING` são somente lidos: recuperar a sessão não reinicia nem
duplica geração.

O TTL atual do token público continua sendo a política de expiração. Depois do
prazo, recovery responde `410 Gone`. O endpoint não depende do navegador ou de
polling contínuo: fechar a página e retornar com `resumeId` e token preserva a
identidade do agregado. A finalização repetida depois do retorno continua
idempotente pela chave já persistida.

O `PublicResumeRecoveryService` histórico do PR #147 não foi restaurado porque
seu scheduler periódico e scan de tabela não são necessários para estes casos.
Uma futura fila durável poderá reclamar itens `QUEUED`/`PROCESSING` com lease,
retry e DLQ sem mudar este contrato público.

### Canvas profissional integrado ao pipeline

O Canvas atual passou a consumir o pipeline `draft → finalize → recovery` pela
camada `features/canvas/generation`, sem alteração de layout ou remoção de
etapas. Profissão, situação, experiência, status do currículo, upload/criação do
zero, status e descrição da vaga, idioma, template, e-mail e review continuam
sob responsabilidade de `CanvasFlow.tsx`.

A mesma chave `applin_canvas_input_payload` já usada na transição para o
resultado agora persiste `draftId`, `publicEditToken`, estados e uma chave de
idempotência por operação lógica. O serviço grava as chaves antes da primeira
requisição; refresh e duplo clique reutilizam a identidade em vez de criar uma
segunda fonte de localStorage. O resultado continua usando o contrato e os
eventos de funil existentes.

Uploads reutilizam a pré-extração atual por `extractionId`, token e source hash;
criação do zero envia os mesmos dados estruturados do wizard. Os únicos eventos
técnicos adicionados são `canvas_draft_created`,
`canvas_generation_finalized` e `canvas_generation_recovered`.

### Oferta pré-geração integrada

Depois de `review`, o Canvas atual apresenta `offer` com três decisões explícitas:
`COMPLETE`, `PDF_ONLY` e `FREE`. `FREE` permanece visível e segue diretamente
para finalize, preview, score e o paywall pós-geração já existente. A etapa não
remove nem reorganiza perguntas anteriores e usa copy PT/EN/ES.

Nas ofertas pagas, o frontend cria e persiste o draft antes de reutilizar
`POST /billing/public-checkout` com `resumeId`, `offerCode`, `billingRegion` e
token. O draft não é finalizado pelo navegador. O pedido pendente e a escolha
ficam na mesma sessão já usada pelo Canvas, e retornos de Mercado Pago ou Stripe
são encaminhados ao `/pedido/:orderId` atual. Sem `orderId`, o fluxo retorna ao
Canvas sem iniciar geração.

Somente a entrega executada após confirmação do provedor chama a finalização
idempotente do draft. O billing continua autoridade do snapshot de oferta,
preço, moeda, status e entitlement; depois de `COMPLETED`, a entrega atual gera
somente os artefatos de `PDF_ONLY` ou `COMPLETE`. Pedidos `PENDING` não chamam
finalize e o draft continua recuperável.

1. Um draft público persistido antes de qualquer trabalho caro, incorporado ao
   agregado e ao endpoint canônicos.
2. Idempotência explícita na criação/finalização, incluindo concorrência,
   resposta repetida e expiração.
3. Máquina de estados de geração e endpoint de status compatíveis com resumes
   existentes.
4. Finalização durável por worker/fila com retry, timeout, lock, métricas e DLQ.
5. Proteção criptográfica versionada caso o token precise ser recuperável; se
   não precisar, preferir hash não reversível e continuar validando o header
   `x-resume-edit-token`.
6. Reconciliador entre draft remoto e persistência local, preservando TTL,
   IndexedDB e retomada após redirect de pagamento.
7. Instrumentação e traduções incrementais para estados novos, mantendo nomes
   de eventos e chaves já consumidas.

## Capacidades descartadas ou adiadas

### Não portar

- o layout e o onboarding de `CanvasV2Onboarding`;
- troca de `CanvasFlow.tsx` por Canvas V2, inclusive por feature flag;
- pipeline de drafts paralelo a `POST /resumes/public/generate`;
- merge agregado do PR #147;
- chaves i18n V2 sem consumidor;
- `NullAppAuthDelivery` ou qualquer autenticação que aceite request sem entregar
  o challenge;
- scan periódico irrestrito da tabela de resumes.

### Adiar

- frontend `/app`, cookies seguros e ownership de recursos no AppAuth;
- recovery server-side de drafts abandonados;
- migração de resumes legados;
- recuperação reversível de token, até existir política de chave/rotação e uma
  necessidade operacional comprovada.

## Riscos

1. **Regressão do Canvas:** substituir o fluxo atual remove profissão, situação,
   experiência, criação do zero/upload, vaga opcional ou específica, idioma,
   template, e-mail, review e resultado.
2. **Dois pipelines:** drafts V2 e geração atual podem produzir dois resumes,
   cobranças ou deliveries para a mesma intenção.
3. **Falsa assincronicidade:** alterar estado e disparar trabalho em memória não
   garante execução após restart.
4. **Idempotência parcial:** uma chave sem escrita condicional/lock ainda permite
   corrida entre finalize, webhook e recovery.
5. **Criptografia operacionalmente frágil:** AES-GCM sem versão, rotação e KMS
   torna tokens irrecuperáveis ou amplia impacto de vazamento.
6. **Recovery caro:** `ScanCommand` frequente cresce com a tabela e pode repetir
   processamento sem paginação, lease e backoff.
7. **Sessão AppAuth bearer:** a fundação entrega challenge via SES e possui
   revogação, mas cookies HttpOnly/Secure e CSRF ainda são necessários antes do
   frontend `/app` completo.
8. **Divergência comercial:** mapear `FREE`/`PAID` diretamente para
   `PDF_ONLY`/`COMPLETE` conflita com plano, oferta, pagamento e entitlement.
9. **Perda de atribuição:** mudanças no redirect ou storage podem eliminar UTM,
   eventos e retomada de pedido.
10. **Regressão multilíngue:** importar locales antigos pode sobrescrever copy e
    fallback atuais.

## Sequência recomendada

1. Congelar por testes de caracterização o Canvas, geração, resultado, billing,
   analytics, storage e i18n atuais.
2. Especificar uma única máquina de estados e a compatibilidade de dados entre
   resume legado, draft e transaction, sem alterar endpoints.
3. Definir idempotency key, escrita condicional, TTL e semântica de replay.
4. Definir fila/worker durável e persistência-before-dispatch; então implementar
   status internamente.
5. Incorporar criação/finalização de draft ao serviço atual e manter
   `POST /resumes/public/generate` compatível durante migração.
6. Adicionar polling de status ao serviço de geração atual, sem trocar o wizard
   nem `ResultFlow`.
7. Reconciliar draft remoto com localStorage/IndexedDB usando versão e timestamp.
8. Integrar estados novos a analytics e PT/EN/ES somente quando houver
   consumidores.
9. Validar `FREE`, `PDF_ONLY`, `COMPLETE`, Mercado Pago e Stripe de ponta a ponta
   antes de ativação gradual.
10. Projetar recovery somente após métricas do pipeline; tratar app-auth como
    iniciativa separada.

## Testes existentes relevantes

### Canvas, persistência e resultado

- `apps/front/src/components/canvas/CanvasFlow.test.tsx`
- `apps/front/src/components/canvas/ResultFlow.test.tsx`
- `apps/front/src/components/canvas/canvasRecovery.test.ts`
- `apps/front/src/features/canvas/generation/resume-generation.service.test.ts`
- `apps/front/src/features/canvas/session/canvas-session.service.test.ts`
- `apps/front/src/features/canvas/wizard/canvas-validation.test.ts`
- `apps/front/src/features/canvas/wizard/useCanvasDraft.test.ts`
- `apps/front/src/features/canvas/wizard/useCanvasWizard.test.ts`
- `apps/front/src/features/canvas/result/result-data.test.ts`
- `apps/front/src/features/canvas/result/useResultReveal.test.ts`

### Billing, ofertas e retorno

- `apps/front/src/services/billing.service.test.ts`
- `apps/front/src/app/(pt)/pedido/[orderId]/order-status.test.ts`
- `apps/api/src/core/billing/catalog/offers.catalog.spec.ts`
- `apps/api/src/core/billing/test/billing.controller.spec.ts`
- `apps/api/src/core/billing/test/billing.service.spec.ts`
- `apps/api/src/core/billing/test/stripe.service.spec.ts`
- `apps/api/src/core/billing/test/analytics.spec.ts`

### Resume, acesso e recovery comercial

- `apps/api/src/core/resumes/test/resume-extractions.service.spec.ts`
- `apps/api/src/core/resumes/test/resumes.public-generation.service.spec.ts`
- `apps/api/src/core/resumes/test/resumes.public-access.service.spec.ts`
- `apps/api/src/core/resumes/test/resumes.pdf-lifecycle.service.spec.ts`
- `apps/api/src/core/email-campaigns/email-campaigns.service.spec.ts`
- `apps/api/src/infrastructure/mail/templates/recovery.templates.spec.ts`

Os testes históricos específicos de drafts, app-auth e staging não estão na
suíte deste snapshot. Eles podem orientar casos, mas devem ser reescritos contra
os contratos atuais, não copiados sem revisão.

## Arquivos da `developer` que não podem sofrer regressão

A lista abaixo é deliberadamente explícita e funciona como guarda de revisão:

- `apps/front/src/components/canvas/CanvasFlow.tsx`
- `apps/front/src/components/canvas/CanvasFromScratchForm.tsx`
- `apps/front/src/components/canvas/CanvasProfileQuestions.tsx`
- `apps/front/src/components/canvas/OcrUploadArea.tsx`
- `apps/front/src/components/canvas/ExampleJobsModal.tsx`
- `apps/front/src/components/canvas/ResultFlow.tsx`
- `apps/front/src/features/canvas/domain/canvas.steps.ts`
- `apps/front/src/features/canvas/domain/canvas.types.ts`
- `apps/front/src/features/canvas/domain/profession-guidance.ts`
- `apps/front/src/features/canvas/generation/resume-generation.service.ts`
- `apps/front/src/features/canvas/session/canvas-session.service.ts`
- `apps/front/src/features/canvas/wizard/useCanvasDraft.ts`
- `apps/front/src/features/canvas/wizard/useCanvasWizard.ts`
- `apps/front/src/components/canvas/canvasRecovery.ts`
- `apps/front/src/lib/draftStorage.ts`
- `apps/front/src/components/canvas/ResultFlow.tsx`
- `apps/front/src/features/canvas/result/components/ResultCheckoutBar.tsx`
- `apps/front/src/lib/analytics.ts`
- `apps/front/src/lib/attribution.ts`
- `apps/front/src/lib/billing.ts`
- `apps/front/src/hooks/useBillingRegion.ts`
- `apps/front/src/hooks/useCheckout.ts`
- `apps/front/src/app/(pt)/pedido/[orderId]/page.tsx`
- `apps/front/src/i18n.ts`
- `apps/front/src/locales/pt/translation.json`
- `apps/front/src/locales/en/translation.json`
- `apps/front/src/locales/es/translation.json`
- `apps/api/src/core/resumes/resumes.controller.ts`
- `apps/api/src/core/resumes/resumes.service.ts`
- `apps/api/src/core/resumes/resume-extractions.service.ts`
- `apps/api/src/core/resumes/entities/resume.entity.ts`
- `apps/api/src/core/billing/billing.controller.ts`
- `apps/api/src/core/billing/billing.service.ts`
- `apps/api/src/core/billing/stripe.service.ts`
- `apps/api/src/core/billing/catalog/offers.catalog.ts`

Qualquer porte futuro deve demonstrar, por diff e testes, que esses arquivos
mantêm as jornadas atuais. Preservar significa compatibilidade comportamental;
não significa proibir alterações incrementais e revisadas.
