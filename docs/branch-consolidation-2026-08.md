# Consolidação seletiva de branches — 2026-08

## Escopo e fonte de verdade

Esta consolidação parte de `developer` no SHA
`59981636e0b779cca091ef69cd7cd2037633c411`, atualizado exclusivamente por
fast-forward de `origin/developer`. O Canvas legado reorganizado na developer é
a única implementação ativa e continua sendo a fonte de verdade para Canvas,
geração, resultado e billing.

Não foram feitos merges, resets, rebases, force-pushes ou cherry-picks de
commits agregadores. As branches foram usadas apenas para inspeção de histórico
e diff.

## Matriz de inventário

| Branch | Commits exclusivos | Arquivos exclusivos | Arquivos sobrepostos | Capacidade pretendida | Dependências / consumidor real na developer | Decisão | Justificativa |
|---|---|---|---|---|---|---|---|
| `feature/canvas-commercial-flow` | Nenhum | Nenhum | Nenhum | Fluxo comercial do Canvas | A branch é idêntica à developer; o fluxo atual já está presente | Já presente na developer; não incorporar | Fato confirmado por `git diff developer...origin/feature/canvas-commercial-flow` vazio |
| `feature/v2-landing` | `9a4b661`, `f491967`, `8bdb183`, `9ed15c9`, `9de56d7` | Contratos/manifestações V2 em `.kiro/` e `docs/applin-v2/`, sem consumidor atual | Home PT/EN/ES, `LandingPageClient.tsx`, `HeroSection.tsx` | Diferenciar home de landing orgânica, conjunto enxuto de seções e copy específica de hero | `LandingPageClient`, `HeroSection`, páginas localizadas da home e renderer de seções existentes | Incorporar seletivamente | `pageIntent`, `HOME_LANDING_SECTIONS`, copy `home.hero.*` e correções responsivas têm consumidor real; contratos V2 não têm consumidor e ficam fora |
| `feature/v2-integration` | `ef4e324`, `9de56d7` | Contratos/manifestações V2 | `apps/front/src/i18n/locales/{pt,en,es}.json` | Adicionar traduções da onda V2 | A landing portada consome `home.hero.title` e `home.hero.subtitle`; `home.audience.*` e `home.process.*` também serão consumidos pelo renderer existente | Incorporar semanticamente somente chaves consumidas | Não importar `canvas.v2.*`, que não possui consumidor preservado e pertence ao Canvas V2 desativado |
| `feature/v2-api` | `73510fa`, `a050bdb`, `2cc55ac`, `9de56d7` | DTOs de drafts, teste de drafts e documento AES-GCM | `resume.entity.ts`, `resume-extractions.service.ts`, `resumes.controller.ts`, `resumes.service.ts` | Pipeline público de drafts, status, finalização, idempotência e token criptografado | Depende de novos contratos de draft e de consumidor frontend; a developer usa `POST /resumes/public/generate` e o modelo atual de billing/resume | Não incorporar; documentar para trabalho futuro | Duplica geração pública e altera arquivos protegidos. Ainda faltam coexistência, idempotência definitiva, efeitos antes do Put condicional, persistência/migração, async real, contrato frontend e rotação segura de chave |
| `feature/v2-app-foundation` | `96782da`, `ca5384e`, `9de56d7` | `core/app-auth/**` e especificações V2 | `apps/api/src/app.module.ts` | Login sem senha, challenge, sessão e guard para `/app/auth` | Depende de adaptador de e-mail real, TTL, tabelas e frontend `/app`; a branch usa `NullAppAuthDelivery` | Não ativar; documentar para trabalho futuro | Ativar endpoints aceitaria solicitações sem enviar códigos, criando login inutilizável. Requer logout/revogação, infraestrutura, integração frontend e segurança operacional |
| `feature/v2-staging-validation` | `1ff3a92` mais a agregação das commits das outras frentes V2 | Recovery, AppAuth, drafts, Canvas V2, contratos e traduções | Resume, app module, CanvasFlow, página `/canvas`, landing e locales | Validar/agregar todas as frentes V2 e recuperar gerações interrompidas | Recovery depende do pipeline de drafts; Scan periódico depende de tabela/indexação e consumidor funcionais | Não usar como fonte única; não incorporar recovery/Scan | É uma agregação, não uma implementação independente. O loop periódico adicionaria Scan sem índice, paginação, métricas e consumidor funcional |
| `feature/v2-canvas` | `79fd4ff`, `41d30f2`, `4a35c6a`, `968ab07`, `8e6a39d`, `607f6ee`, `9de56d7` | `features/canvas/v2/**` e manifesto V2 | `canvas/page.tsx`, `CanvasFlow.tsx` | Onboarding V2 opt-in, sessão V2 e cliente de drafts | Depende dos endpoints de drafts e do contrato V2; o Canvas preservado já cobre upload, OCR, vaga, geração, resultado e checkout | Não incorporar nem ativar; descartar arquivos mortos | Não preserva o fluxo completo atual e não pode substituir Legacy `CanvasFlow` |
| `feature/better-canvas-3.0` | Nenhum | Nenhum | Nenhum | Variante visual/estrutural do Canvas | Nenhum conteúdo exclusivo | Não incorporar | Confirmada integralmente atrás de `developer`, sem commits exclusivos |

## Porte seletivo realizado

Foi portada a intenção da home para PT, EN e ES:

- `pageIntent="home"` nas três páginas de home;
- `HOME_LANDING_SECTIONS` com `dor`, `comoFunciona`, `audience`,
  `beforeAfter`, `pricing` e `faq`;
- copy própria de `home.hero.title` e `home.hero.subtitle`;
- ajustes mínimos de responsividade em `HeroSection` (`box-border` e
  `break-words`).

O restante da landing orgânica, SEO, tracking, CTA, fallback e comportamento
atual foi preservado. O merge semântico dos locales não adiciona `canvas.v2.*`.

## Capacidades explicitamente não ativadas

- `CanvasV2Onboarding`, `canvas-v2-session`, `canvas-v2.client`,
  `canvas-v2.types`, flag `NEXT_PUBLIC_CANVAS_V2_ONBOARDING` e seleção
  condicional em `/canvas`;
- drafts públicos, status/finalização V2, segundo pipeline de geração e
  criptografia recuperável de `publicEditToken`;
- recovery loop e ScanCommand periódico;
- `AppAuthModule`, endpoints `/app/auth` e `NullAppAuthDelivery`;
- etapa comercial nova, escolha antecipada de oferta, checkout automático,
  PRO_INTERVIEW, carta de apresentação, alteração de preços ou redesenho do
  Canvas/ResultFlow.

## Compatibilidade verificada por inspeção

O porte não toca `resume.entity.ts`, `resumes.service.ts`, `CanvasFlow.tsx`,
`canvas/page.tsx`, `ResultFlow.tsx`, o domínio/wizard/generation/result/session/
shell do Canvas, recovery/IndexedDB, FormData, billing ou o fluxo de resultado.
As correções recentes de `originalData`, billing, preços PDF_ONLY/COMPLETE,
idiomas PT/EN/ES, persistência, navegação e analytics permanecem na developer.
