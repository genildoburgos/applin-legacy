# Consolidação seletiva de branches — auditoria final

## Estado auditado

Esta auditoria foi executada em `developer` no SHA
`9351ce3e0b59acdbecd180d1a75f8c6769010d75`, alinhado a
`origin/developer`. O commit `9351ce3` (`feat(canvas): add interaction feedback
and restore wizard flow reset`) já estava na branch e foi preservado como parte
do Canvas legado atual.

O working tree continha apenas a alteração gerada pelo Next em
`apps/front/next-env.d.ts`; ela não pertence à consolidação. Nenhum arquivo de
Canvas, API ou autenticação foi sobrescrito durante esta auditoria.

## Matriz final

| Branch | Commits exclusivos | Arquivos exclusivos | Arquivos sobrepostos | Capacidade pretendida | Consumidor existente na `developer` | Dependências ausentes | Riscos | Decisão final | Código efetivamente portado | Justificativa |
|---|---|---|---|---|---|---|---|---|---|---|
| `feature/canvas-commercial-flow` | Nenhum | Nenhum | Nenhum | Fluxo comercial do Canvas | O Canvas e billing atuais já existem na developer | Nenhuma | Nenhum | Já presente; não incorporar | Nenhum | `git diff developer...origin/feature/canvas-commercial-flow` continua vazio |
| `feature/better-canvas-3.0` | Nenhum | Nenhum | Nenhum | Variante anterior de Canvas | Canvas legado reorganizado atual | Nenhuma | Regressão e duplicação | Superada; não incorporar | Nenhum | Continua integralmente atrás da developer |
| `feature/v2-landing` | `9a4b661`, `f491967`, `8bdb183`, `9ed15c9`, `9de56d7` | Contratos em `.kiro/` e `docs/applin-v2/` | Homes PT/EN/ES, `LandingPageClient`, `HeroSection` | Diferenciar home e landing orgânica | `LandingPageClient`, `LpSectionsRenderer`, páginas localizadas e tracking atuais | Nenhuma para o porte seletivo | Perder seções, SEO ou CTA se substituída integralmente | Incorporada seletivamente | `pageIntent`, `HOME_LANDING_SECTIONS`, hero da home e `box-border`/`break-words` | A intenção foi portada sobre os arquivos atuais; a landing orgânica mantém seu conjunto completo |
| `feature/v2-integration` | `ef4e324`, `9de56d7` | Manifestos/contratos V2 | Locales PT/EN/ES | Adicionar traduções da landing V2 | `home.hero.title` e `home.hero.subtitle` são consumidos pelo hero localizado | Nenhuma para essas chaves | Adicionar chaves não consumidas aumenta dívida e confusão | Incorporada semanticamente | Apenas `home.hero.*` em PT/EN/ES | `home.audience.*`, `home.process.*` e `canvas.v2.*` não têm consumidor real e ficaram fora |
| `feature/v2-api` | `73510fa`, `a050bdb`, `2cc55ac`, `9de56d7` e contrato base | DTOs de draft, teste V2, documento AES-GCM | `resume.entity`, `resume-extractions`, `resumes.controller`, `resumes.service` | Draft público, status, finalização, idempotência, estados FREE/PAID e token recuperável | O consumidor real continua sendo `POST /resumes/public/generate`, com FormData e billing atuais | Pipeline frontend, contrato de migração, persistência definitiva, processamento assíncrono real, chave/rotação de criptografia e integração com billing | Segundo pipeline concorrente; efeitos antes da persistência; estados divergentes; endpoint sem consumidor; token recuperável sem política operacional | Fora da aplicação; trabalho futuro documentado | Nenhum | Os endpoints `public/drafts`, `public/:id/status` e `public/:id/finalize` não foram adicionados |
| `feature/v2-app-foundation` | `96782da`, `ca5384e`, `9de56d7` | `core/app-auth/**` e especificações | `apps/api/src/app.module.ts` | Conta, challenge, sessão, guard e login sem senha | Nenhum frontend `/app` funcional consumidor; o produto público continua sem cadastro | Adapter SES real, cookies, logout/revogação, tabelas/TTL, rate limits por e-mail/IP, `/app/auth/me`, frontend e testes de integração | Login aparentemente funcional com `NullAppAuthDelivery`; sessão retornada fora de cookie; segurança incompleta | Fora da aplicação; trabalho futuro documentado | Nenhum | `AppAuthModule` e `/app/auth` não estão ativos na developer |
| `feature/v2-staging-validation` | `1ff3a92` mais a agregação das demais frentes | Recovery, AppAuth, drafts, Canvas V2, contratos e traduções | Resume, módulo raiz, CanvasFlow, página Canvas, landing e locales | Validar todas as frentes V2 e recuperar drafts abandonados | Nenhum consumidor funcional do pipeline de drafts | Índice, paginação, limite, lock, métricas, backoff, DLQ e prova de custo/escala | Scan periódico sem controle e recovery de fluxo inexistente | Não usar como fonte única; recovery fora | Nenhum | É uma agregação, não uma fonte independente; o recovery depende dos drafts não ativados |
| `feature/v2-canvas` | `79fd4ff`, `41d30f2`, `4a35c6a`, `968ab07`, `8e6a39d`, `607f6ee`, `9de56d7` | `features/canvas/v2/**` e manifesto | `/canvas` e `CanvasFlow` | Onboarding V2, sessão e cliente de drafts | `CanvasFlow` legado atual cobre upload, OCR, vaga, geração, preview, resultado e checkout | API de drafts e contrato V2 | Substituição parcial do fluxo atual; duplicação de sessão e perda de capacidades | Fora da aplicação; descartada como implementação ativa | Nenhum | Não há `CanvasV2Onboarding`, `canvas-v2.*` ou flag V2 ativos |

## Landing e traduções absorvidas

Absorvido na consolidação anterior:

- `pageIntent="home"` nas homes PT, EN e ES;
- `HOME_LANDING_SECTIONS` somente para a home;
- `home.hero.title` e `home.hero.subtitle` em PT, EN e ES;
- correções responsivas mínimas em `HeroSection`.

O consumidor de `home.audience.*` e `home.process.*` não existe no renderer
atual; essas chaves da branch de integração não foram portadas. As chaves
`canvas.v2.*` também não foram portadas. A landing orgânica existente mantém
SEO, tracking, CTA, fallback e seções da developer.

## Auditoria da API V2

O pipeline V2 implementa `POST /resumes/public/drafts`, `GET
/resumes/public/:id/status` e `POST /resumes/public/:id/finalize`, com hashes de
idempotência, estados `DRAFT`, `QUEUED`, `PROCESSING`, `COMPLETED` e `FAILED`,
estados de fulfillment, intenção `FREE`/`PAID`, resumo de extração e
`publicEditTokenCiphertext`.

Ele não foi incorporado porque ainda cria outro caminho de geração. A
finalização despacha otimização e análise depois de uma atualização de estado,
mas não constitui uma fila assíncrona durável, não resolve a migração dos
resumes atuais, não define a relação final com checkout/resumeId e depende de
uma política de chave/rotação para recuperar token. Os testes V2 permanecem
referência da branch, não entram na suíte ativa.

## Recovery de drafts

`PublicResumeRecoveryService` da staging executa a cada 60 segundos e chama
`recoverAbandonedPublicDrafts()`. Ele fica fora porque essa operação só faz
sentido depois da ativação dos drafts. A consolidação também não adiciona
`ScanCommand` periódico: faltam índice, paginação, limites, lock, métricas,
backoff, DLQ e evidência de custo/escala.

## Autenticação e `/app`

`feature/v2-app-foundation` possui conta, challenge, sessão, guard e rotas
`/app/auth/request`, `/app/auth/verify` e `/app/auth/me`, mas registra
`NullAppAuthDelivery` no módulo. A solicitação pode ser aceita sem que o código
chegue ao usuário. Além disso, a jornada proposta ainda não entrega frontend
`/app`, cookies completos, logout/revogação, TTL/tabelas operacionais e
integração real com o MailService/SES.

Portanto `AppAuthModule`, endpoints, providers e entidades não estão ativos.
O produto continua anônimo: gerar, visualizar, editar e pagar não exige login.

## Canvas único e compatibilidade

Não foram ativados Canvas V2, drafts, recovery ou AppAuth. O Canvas legado atual
permanece único e inclui o commit recente de reset do wizard e feedback de
interação. A auditoria preserva como fonte de verdade `CanvasFlow`,
`GuidedHeroForm`, wizard/draft local, recovery/IndexedDB, geração pública,
`ResultFlow`, billing MP/Stripe, `PDF_ONLY`, `COMPLETE`, UTMs, analytics e
locales PT/EN/ES.

## Trabalho futuro necessário

### Drafts

1. Definir contrato único com `POST /resumes/public/generate` ou uma migração
   explícita sem duplicar pipeline.
2. Definir idempotência, estados e relação com billing/resumeId para dados
   legados e novos.
3. Persistir primeiro, então enfileirar em worker durável com retry, lock,
   timeout, métricas e DLQ.
4. Definir KMS/secret versionado, rotação e recuperação segura do token.
5. Implementar consumidor frontend e testes de compatibilidade antes de expor
   qualquer endpoint.

### `/app`

1. Implementar entrega real via MailService/SES e não enumeração.
2. Configurar tabelas DynamoDB, TTL, índices, cookies seguros e revogação.
3. Implementar rate limit por e-mail/IP, expiração e tentativas.
4. Implementar frontend `/app` e integração de sessão sem tornar o Canvas
   dependente de login.
5. Cobrir request, verify, sessão, logout, ownership e integração em testes.

Nenhum branch antigo foi excluído, nenhum PR foi fechado e nenhuma atualização
forçada foi feita.
