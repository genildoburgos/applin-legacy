# Relatório final — integração V2 segura

## 1. Base e estado final

- SHA base da `developer`: `523fadd9c7cbf111e850ce1f16cf82c13bd68a34`.
- Branch: `integration/v2-safe-port`.
- Tip funcional auditado antes deste relatório: `8c6026f7e6b6b98f3e369ef97d22da928aee137e`.
- O SHA final publicável é o commit que contém este relatório e deve ser conferido
  com `git rev-parse HEAD` antes do push.

Nenhum PR ou branch `feature/v2-*` foi mergeado. Cada capacidade foi reescrita ou
adaptada sobre os contratos atuais, mantendo a `developer` como fonte de verdade.

## 2. Checklist de preservação e funcionamento

- [x] Canvas profissional da developer preservado
- [x] fluxo de profissões preservado
- [x] create-from-scratch preservado
- [x] upload preservado
- [x] vaga preservada
- [x] idioma preservado
- [x] template preservado
- [x] email preservado
- [x] review preservado
- [x] FREE funcional
- [x] PDF_ONLY funcional
- [x] COMPLETE funcional
- [x] geração paga só após confirmação
- [x] geração gratuita funcional
- [x] billing Mercado Pago funcional
- [x] billing Stripe funcional
- [x] recovery funcional
- [x] idempotência funcional
- [x] result flow funcional
- [x] analytics preservado
- [x] landing sem regressão
- [x] i18n PT/EN/ES válido
- [x] admin auth intacto
- [x] canvas sem login obrigatório
- [x] AppAuth isolado
- [x] nenhum merge V2 bruto realizado

A conclusão dos itens reflete inspeção do diff contra o SHA base, testes de
caracterização e suítes completas. Landing pages não foram alteradas. O módulo
admin auth não foi modificado; `AppAuthModule` tem controller, guard, sessão,
segredo e tabelas próprios.

## 3. Capacidades recuperadas do PR #145

- public draft persistido no agregado atual;
- criação e finalização idempotentes com escritas condicionais DynamoDB;
- estados `DRAFT`, `QUEUED`, `PROCESSING`, `COMPLETED` e `FAILED`;
- status e recovery autenticados pelo `x-resume-edit-token`;
- payload de draft cifrado com AES-256-GCM;
- token público persistido somente como hash;
- promoção do draft para resume final preservando o mesmo identificador;
- compatibilidade integral de `POST /resumes/public/generate`.

## 4. Capacidades recuperadas do PR #146

`AppAuthModule` foi portado como fundação passwordless isolada:

- conta `ACTIVE` determinística por e-mail normalizado;
- challenge de seis dígitos, hash HMAC, TTL de dez minutos, uso único e limite
  de cinco tentativas;
- entrega real via `MailService`/SES através de `AppAuthDeliveryPort`;
- sessão opaca de 30 dias com segredo aleatório, hash HMAC, TTL e revogação;
- `AppAuthGuard` exclusivo, sem reutilizar ou substituir `AdminAuthGuard`;
- request, verify, me e logout;
- tabelas configuráveis por ambiente.

O Canvas, shadow profiles, billing e rotas públicas não importam nem usam esse
guard. A fundação `/app` pode evoluir sem converter o produto transacional em
uma aplicação com login obrigatório.

## 5. Capacidades recuperadas do PR #147

- recovery sob demanda, sem scheduler e sem scan periódico;
- persistência client-side da identidade, estados e idempotency keys na fonte já
  existente do Canvas;
- retomada após refresh, fechamento, interrupção de polling e falha transitória;
- etapa comercial `offer` adaptada ao Canvas profissional;
- traduções PT/EN/ES consumidas pela nova etapa;
- finalização paga acionada somente pelo delivery após confirmação do provedor.

## 6. Partes deliberadamente não portadas

- `CanvasV2Onboarding` e seu layout simplificado;
- substituição ou feature flag concorrente para `CanvasFlow`;
- scheduler de recovery a cada 60 segundos e `ScanCommand` periódico;
- `NullAppAuthDelivery`;
- autenticação obrigatória no Canvas;
- frontend `/app` completo, ownership de resumes e vinculação de shadow profiles
  a contas;
- checkout ou catálogo paralelo;
- chaves i18n sem consumidor;
- estados ou preços enviados pelo frontend como fonte de autoridade.

## 7. Contratos API finais

### Resume público

- `POST /resumes/public/generate` — endpoint legado preservado.
- `POST /resumes/public/drafts` — cria draft idempotente e devolve `draftId`,
  `status` e `publicEditToken`.
- `POST /resumes/public/:id/finalize` — transição idempotente para `QUEUED`;
  aceita intenção `FREE`, `PDF_ONLY` ou `COMPLETE`, mas entitlement pago é
  concedido exclusivamente pelo pedido aprovado.
- `GET /resumes/public/:id/status` — status persistido.
- `GET /resumes/public/:id/recovery` — identidade, estado e resultado quando
  `COMPLETED`.

### Billing

- `POST /billing/public-checkout` — contrato atual, com `resumeId`, token,
  `offerCode` e `billingRegion`.
- `GET /billing/public-order/:orderId` — status e entitlement do pedido.
- webhooks Mercado Pago e Stripe permanecem os pontos de confirmação.

### AppAuth

- `POST /app/auth/request` — solicita challenge e entrega por SES.
- `POST /app/auth/verify` — consome challenge e emite sessão opaca.
- `GET /app/auth/me` — protegido por `AppAuthGuard`.
- `POST /app/auth/logout` — revoga somente a sessão apresentada.

## 8. Fluxo final do Canvas

```text
Canvas
↓
Wizard
↓
Review
↓
Draft
↓
Offer
├── FREE ───────────────→ Finalize → Preview → Paywall pós-geração
├── PDF_ONLY → Checkout → Approved → Finalize → PDF
└── COMPLETE → Checkout → Approved → Finalize → PDF + DOCX + relatório
```

A implementação prepara o draft no serviço de geração. `CanvasFlow` continua
responsável por profissão, situação, experiência, status do currículo,
upload/criação do zero, vaga, template, idioma, e-mail e review.

## 9. Fluxo FREE

1. Usuário escolhe FREE de forma explícita.
2. Nenhum checkout é criado.
3. Draft é criado/reutilizado e finalizado com idempotency key persistida.
4. Frontend acompanha recovery com polling cancelável e tentativas transitórias
   limitadas.
5. Resultado atual recebe preview, score e análise.
6. Paywall pós-geração existente permanece disponível.

## 10. Fluxo PDF_ONLY

1. Draft é criado, mas não finalizado pelo navegador.
2. Checkout atual recebe `offerCode=PDF_ONLY` e região BR/US.
3. Pedido `PENDING`, falho ou abandonado não inicia geração.
4. Após confirmação do provedor, billing finaliza o draft com chave derivada do
   `orderId`.
5. O catálogo resolve preço e entitlement no backend.
6. Delivery gera e libera somente PDF.

## 11. Fluxo COMPLETE

O fluxo é equivalente ao PDF_ONLY, com `offerCode=COMPLETE`. Depois da geração,
o snapshot de deliverables do pedido libera PDF, DOCX e relatório ATS completo.

## 12. Billing

A arquitetura atual foi reutilizada integralmente. Mercado Pago continua para BR
e Stripe para US. O frontend não envia preço como autoridade; o backend resolve
o catálogo, persiste moeda, valor, offer, deliverables e versão. O `orderId`
identifica a operação e a finalização paga é idempotente. Purchase tracking
existente não foi duplicado; foi acrescentado apenas
`generation_started_after_payment`.

## 13. Recovery e idempotência

A identidade do draft e suas duas idempotency keys são persistidas antes das
operações remotas. Duplo clique, refresh e replay recebem o mesmo draft. Recovery
não reinicia geração. Tokens vencidos retornam `410 Gone`. Polling de frontend é
cancelável; a espera de geração no delivery pago possui timeout de 120 segundos.
Não há scheduler, scan global ou loop infinito.

## 14. AppAuth

`AppAuthModule` é importado ao lado de `AuthModule`, não dentro dele. Usa
`APP_AUTH_SECRET`, tabelas e guard próprios. Challenges e sessões têm TTL do
DynamoDB. O código não consulta admin credentials nem aceita JWT admin. A
entrega usa SES real e não há provider nulo. O contrato ainda é bearer; frontend
`/app` e estratégia de cookie seguro são follow-ups deliberados.

## 15. Testes e verificações

Suítes obrigatórias:

- API: `npm test`, `npm run lint`, `npm run build`;
- frontend: `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`.

Cobertura adicionada inclui drafts, token, expiração, recovery, idempotência,
legacy generate, offer FREE/PDF_ONLY/COMPLETE, checkout sem finalize prematuro,
create-from-scratch, upload, AppAuth challenge/session/revogação e isolamento do
guard. Resultados finais executados são registrados no PR e na resposta final.

## 16. Riscos conhecidos

1. O runner de geração ainda é iniciado no processo da API; fila durável, lease,
   retry e DLQ continuam necessários para tolerância total a restart.
2. A espera pós-pagamento tem timeout limitado, mas ocupa uma execução de
   delivery enquanto a geração termina.
3. Rotação versionada de `PUBLIC_DRAFT_SECRET` e `APP_AUTH_SECRET` ainda não foi
   implementada.
4. AppAuth usa bearer token; cookie HttpOnly/Secure, CSRF e frontend `/app` ainda
   precisam ser projetados antes de uma experiência web completa.
5. As tabelas AppAuth e seus TTLs precisam ser provisionados no IaC/deploy antes
   da ativação em ambiente compartilhado.
6. O build frontend depende do download de Google Fonts no ambiente de build.

## 17. Follow-ups

- worker/fila durável para geração e delivery;
- índice/lease para recuperação operacional, somente se métricas comprovarem a
  necessidade;
- KMS e rotação versionada de segredos;
- provisionamento IaC das três tabelas AppAuth;
- cookies seguros, CSRF, frontend `/app`, ownership e vinculação opcional de
  shadow profiles;
- teste end-to-end em sandbox Mercado Pago e Stripe com webhooks reais;
- eliminar dependência de rede do Google Fonts no build.
