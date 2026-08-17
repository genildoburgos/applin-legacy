# Implementation Plan: Sprint 1.0 Cleanup

## Overview

Sprint subtrativo de limpeza do monolito Applin. Remove código morto, módulos não utilizados, traduções internacionais, métricas duplicadas e over-engineering, consolidando o projeto exclusivamente em PT-BR. A execução segue 5 fases: API Cleanup → Canvas Simplification → Front-End Cleanup → i18n Consolidation → Infrastructure.

## Tasks

- [ ] 1. API Cleanup — Remove Telegram, AdminNotifications, MarketingImages e métricas
  - [ ] 1.1 Remove TelegramModule and all Telegram dependencies
    - Delete `apps/api/src/infrastructure/telegram/` directory entirely (module, service, types)
    - Remove `telegraf` or `node-telegram-bot-api` from `apps/api/package.json` dependencies
    - Remove all imports/injections of `TelegramModule` and `TelegramService` from `OperationalEventsModule`, `AdminNotificationsModule`, `FeedbackModule` and their test files
    - Update `OperationalEventsModule` to have empty `imports: []` array
    - Ensure `OperationalEventsService` logs events via NestJS `Logger` without external messaging
    - Update `FeedbackController` to persist feedback without Telegram dependency (HTTP 201 response preserved)
    - Remove endpoints `/admin/notifications/telegram/status` and `/admin/notifications/telegram/test`
    - Remove 5 Telegram env vars from `.env.example`: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_AUDIT_CHAT_ID`, `TELEGRAM_ALERT_BOT_TOKEN`, `TELEGRAM_ALERT_CHAT_ID`, `TELEGRAM_TIMEOUT_MS`
    - Remove all `process.env` / `ConfigService` reads for Telegram variables
    - Remove startup validation for Telegram env vars so API boots without them
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 15.6, 15.7, 12.1, 12.2, 12.3_

  - [ ] 1.2 Remove AdminNotificationsModule
    - Delete `apps/api/src/core/admin-notifications/` directory (controllers, services, DTOs, tests)
    - Remove `AdminNotificationsModule` import and reference from `app.module.ts`
    - Remove frontend `admin-notifications.service.ts`, its test file, and any imports in hooks/components
    - Verify no other API module injects providers from `AdminNotificationsModule`
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

  - [ ] 1.3 Remove MarketingImagesModule
    - Delete `apps/api/src/core/marketing-images/` directory (controller, service, module, DTO)
    - Remove `MarketingImagesModule` import and reference from `app.module.ts`
    - Remove references in `apps/api/README.md` and `docs/arquitetura-e-produto.md`
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5_

  - [ ] 1.4 Remove TABLE_GLOBAL_METRICS and refactor MonitoringService
    - Remove `incrementMetric` and `getPersistedMetrics` methods from `MonitoringService`
    - Remove all calls to `incrementMetric` in `BillingService`, `ResumesService`, `MailService`, `AiGatewayService`
    - Replace each removed `incrementMetric` call with structured log via NestJS `Logger.log({ event, value })`
    - Update `getSnapshot()` to return only in-memory metrics (system, requests)
    - Remove `TABLE_GLOBAL_METRICS` env var from `.env.example` and all code references
    - Remove `aws_dynamodb_table.global_metrics` resource from Terraform files
    - Remove associated unit tests that reference DynamoDB metrics methods
    - Ensure API starts without `TABLE_GLOBAL_METRICS` env var and health check returns 200
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6_

  - [ ] 1.5 Hardcode AI configuration constants
    - Create `apps/api/src/infrastructure/ai/ai.constants.ts` with `AI_CONFIG` object containing all 7 values as `const`
    - Replace all `process.env` / `ConfigService` reads for AI vars with direct constant imports
    - Remove 7 AI env vars from `.env.example`
    - Update unit tests that manipulate `process.env` for AI vars to validate against constants
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5_

  - [ ] 1.6 Hardcode email campaign delay constants
    - Create `apps/api/src/core/email-campaigns/email-campaigns.constants.ts` with `RECOVERY_DELAYS` and `PAID_NURTURING_DELAYS` objects
    - Replace all `ConfigService.get()` reads for recovery delays in `EmailCampaignsService`
    - Replace all `ConfigService.get()` reads for paid nurturing delays in `schedulePaidCustomerFunnel`
    - Remove 10 email delay env vars from `.env.example`
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 14.1, 14.2, 14.3_

- [ ] 2. Checkpoint — API builds and tests pass
  - Run `npm run build` in `apps/api` — must compile with zero TypeScript errors
  - Run `npm test` in `apps/api` — all remaining tests pass
  - Verify API starts without removed env vars and health check returns 200
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 3. Canvas Simplification — Remove dead steps and landing page flows
  - [ ] 3.1 Remove "Vaga Exemplo" flow from Canvas
    - Remove all components, routes, and assets related to the example job flow
    - Remove mock job data and example job display components
    - Remove related Zustand store references
    - Ensure real job input flow (paste job description) remains functional
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [ ] 3.2 Remove language selection step from Canvas
    - Remove `language` entry from `STEPS_ORDER` array in `canvas.steps.ts`
    - Remove the language selection component
    - Fix `targetLanguage` as literal `'pt'` in all types, stores, and services
    - Ensure API uses PT-BR as default when `targetLanguage` is not sent
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_

  - [ ] 3.3 Remove template selection step from Canvas
    - Remove `template` entry from `STEPS_ORDER` array in `canvas.steps.ts`
    - Remove template selection component and static thumbnail assets
    - Hardcode `"harvard"` as template value in generation payload
    - Ensure API defaults to `"harvard"` if `templateId` is missing
    - Preserve `TemplatePickerModal` for post-generation template switching
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [ ] 3.4 Remove DOCX template lead capture flow
    - Remove `LeadCaptureModal`, `CaptureSection`, `useLeadCapture` hook
    - Remove `isLeadCapture` conditional logic from `LpHeroSection`, `LpSectionsRenderer`, `LpPageClient`
    - Remove `BlogTemplateDownloadCta` component and all its invocations in Blog articles
    - Remove API endpoint `POST /leads/capture`, `marketing_lead_capture` email template, and static DOCX reference
    - Remove routes `/lp/template-gratis` and `/lp/template-gratis-obrigado` from registry
    - Remove entries from `landingPagesRegistry`, `institutional-routes.ts`, `institutional-metadata.ts`, `indexable-routes.ts`
    - Remove associated i18n keys
    - Remove links to template grátis from `RootHeader`, `Footer`, and `blogCommercialTargets`
    - Configure 301 redirects in `next.config.ts`: `/lp/template-gratis` → `/curriculo-com-ia`, `/lp/template-gratis-obrigado` → `/curriculo-com-ia`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7_

- [ ] 4. Checkpoint — Canvas and API builds pass
  - Run `npm run build` in both `apps/front` and `apps/api` — zero errors
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Front-End Cleanup — Remove admin panel, dead code, scripts, and background color
  - [ ] 5.1 Remove Admin Panel from Front-End
    - Delete `src/app/(pt)/admin/` directory entirely
    - Remove shared modules used exclusively by Admin: `src/lib/admin-auth.ts`, `src/services/admin-notifications.service.ts`, `src/services/admin-notifications.service.test.ts`, `src/hooks/useAdminSettingsData.ts`, `src/hooks/useAdminSettingsData.test.tsx`, `src/components/admin/`
    - Remove admin-related links from navigation components
    - Remove any admin redirect/rewrite rules from `next.config` or middleware
    - Verify API admin endpoints remain untouched
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [ ] 5.2 Remove obsolete scripts and reports
    - Delete `apps/front/scripts/` directory entirely
    - Delete `apps/front/reports/` directory entirely
    - Remove npm scripts from `apps/front/package.json` that reference `scripts/` folder (`audit:indexing`, `blog:sync`, `blog:new`)
    - Remove any external imports/references to files in these folders
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5_

  - [ ] 5.3 Deep dead code cleanup in Front-End
    - Identify and remove all exported types not imported by active pages (Canvas, Landing Pages, Blog)
    - Remove React components not referenced directly or transitively by active pages
    - Remove providers and hooks not used by active pages (preserve global providers in `app/layout.tsx`)
    - Preserve shared modules used by build infrastructure (`next.config`, `tailwind.config`, `postcss.config`)
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

  - [ ] 5.4 Remove yellow background color
    - Set CSS variable `--background` in `:root` (light theme) to `#FFFFFF`
    - Remove yellow/gold glow variables (`--bg-glow-1`, `--bg-glow-2`) and decorative yellow gradients
    - Preserve `bg-yellow-100` on `<mark>` elements and progress gradients (`from-orange-500 via-brand to-yellow-400`)
    - Preserve dark theme and `.blog-layout` `--background` values unchanged
    - _Requirements: 26.1, 26.2, 26.3, 26.4, 26.5_

- [ ] 6. Checkpoint — Front-End builds and tests pass
  - Run `npm run build` in `apps/front` — zero errors
  - Run `npm test` in `apps/front` — all remaining tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. i18n Consolidation — Remove international routes and translation runtime
  - [ ] 7.1 Remove international route groups (EN and ES)
    - Delete `apps/front/src/app/(en)/` directory entirely
    - Delete `apps/front/src/app/(es)/` directory entirely
    - Verify all `(pt)` routes remain accessible at same URLs
    - Update `sitemap.ts` and `robots.ts` to exclude all `/en` and `/es` URLs
    - Remove middleware or i18n config that redirects/rewrites to `en` or `es` locales
    - Remove internal links and imports referencing EN/ES routes
    - _Requirements: 21.1, 21.2, 21.3, 21.4, 21.5, 21.6_

  - [ ] 7.2 Refactor SEO to exclusively PT-BR
    - Update `sitemap.ts` to generate only PT-BR URLs
    - Remove EN/ES entries from `INSTITUTIONAL_ROUTE_MAP`, `BLOG_LOCALES`, `getBlogHubPath`
    - Remove all `hreflang` tags and `alternates.languages` objects from metadata API and sitemap
    - Set canonicals pointing exclusively to `https://applin.com.br` PT-BR URLs
    - Remove or simplify multilingual alternate helpers (`getBlogAlternates`, `getBlogHubAlternates`, `getInstitutionalRouteAlternates`) to return only pt-BR
    - _Requirements: 22.1, 22.2, 22.3, 22.4, 22.5_

  - [ ] 7.3 Consolidate i18n runtime to PT-BR only
    - Delete `en.json` and `es.json` from `src/i18n/locales/`
    - Remove `LanguageSwitcher` component and all its references (Footer, headers)
    - Remove `applin_lang` localStorage read/write from `I18nProvider`
    - Remove `?lang` query parameter handling from `I18nProvider` and `useUtmParams`
    - Configure i18next with `supportedLngs: ['pt']`, `lng: 'pt'`, `fallbackLng: 'pt'`
    - _Requirements: 23.1, 23.2, 23.3, 23.4, 23.5, 23.6, 23.7, 23.8, 23.9_

  - [ ] 7.4 Update tests post i18n consolidation
    - Update sitemap tests: no URLs with `/en/` or `/es/`, no `alternates.languages` beyond `pt-BR` and `x-default`
    - Update route tests: locale helpers return only `pt-BR`, `/en/*` and `/es/*` paths not resolved
    - Update institutional-routes tests: `INSTITUTIONAL_ROUTE_MAP` only has `pt` entries
    - Update blog tests: `BLOG_LOCALES` contains only `pt-BR`
    - Verify no hardcoded href references `/en/*` or `/es/*`
    - _Requirements: 24.1, 24.2, 24.3, 24.4, 24.5, 24.6_

  - [ ] 7.5 Remove i18n library completely
    - **⚠️ ATENÇÃO ANTES DE EXECUTAR:** Antes de substituir qualquer `t('key')`, leia o arquivo `pt.json` completo e verifique: (1) todas as chaves possuem valor em português preenchido — chaves com string vazia `""` ou ausentes vão gerar UI quebrada silenciosamente; (2) o número de chaves no `pt.json` bate com o número de chamadas `t(...)` no código (use grep para contar). Se encontrar chaves vazias ou ausentes, preencha os valores antes de prosseguir com a remoção da biblioteca.
    - Replace all `t('key')` calls with the corresponding Portuguese text from `pt.json`
    - Replace `t('key', { defaultValue: '...' })` calls with the `defaultValue` text
    - Replace `i18n.language` references with fixed `'pt'` value
    - Remove `i18next` and `react-i18next` from `package.json` and `package-lock.json`
    - Delete `src/i18n/` directory, `I18nProvider` component, `useSafeTranslation` hook
    - Delete `add_i18n.js` from project root
    - Remove `react-i18next` mocks from test files
    - Delete all remaining JSON translation files (`pt.json`)
    - Verify zero imports of `i18next` or `react-i18next`, zero `t()` calls, zero `useTranslation()` calls
    - _Requirements: 25.1, 25.2, 25.3, 25.4, 25.5, 25.6, 25.7_

- [ ] 8. Checkpoint — i18n consolidation complete
  - Run `npm run build` in `apps/front` — zero errors
  - Run `npm test` in `apps/front` — all tests pass
  - Verify sitemap contains zero `/en` or `/es` URLs
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Infrastructure — Docs, folder reorganization, scripts, pipelines, and audit
  - [ ] 9.1 Clean obsolete documentation
    - Remove from `docs/` all files NOT in the preserved list
    - Preserved docs: `arquitetura-e-produto.md`, `infraestrutura-e-operacoes.md`, `marketing-e-distribuicao.md`, `seo-tecnico.md`, `applin-product-brief.md`, `applin_email_templates_context.md`, `master-backlog-applin.md`
    - Remove `docs/spec/` directory (if not referenced by preserved docs)
    - Remove `docs/tools/` directory (if scripts not actively used)
    - Ensure no empty subdirectories remain in `docs/`
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.5_

  - [ ] 9.2 Reorganize monolith folder structure
    - **Mapeamento exato de docker-compose (fonte → destino):**
      - `deploy/api/docker-compose.yml` (build local / dev) → **raiz do repositório** `docker-compose.yml`
      - `deploy/api/image/docker-compose.yml` (deploy por imagem) → `infra/docker/docker-compose.yml`
    - Após mover, atualizar todos os comandos e referências internas nos arquivos movidos para refletir os novos caminhos relativos de contexto de build (ex: `context: ./apps/api` a partir da raiz, ou `context: ../../apps/api` a partir de `infra/docker/`)
    - Create `infra/docker/` directory
    - Move Terraform files to `infra/terraform/` (if not already there)
    - Delete `deploy/` folder entirely after ambos os arquivos forem movidos e validados
    - Ensure `.agents/` folder remains at root with no duplicates
    - Update all documentation references from `deploy/api/` and `deploy/api/image/` to reflect the new locations
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5, 17.6_

  - [ ] 9.3 Remove obsolete root scripts
    - Identify root-level scripts (`.js`, `.sh`, `.mjs`, `.ts` standalone) not referenced by any workflow, `package.json`, or README
    - Remove identified scripts (e.g., `add_i18n.js` if not already removed in 7.5)
    - Remove references from workflows if any script marked for removal is referenced
    - Verify no `package.json` references removed files
    - _Requirements: 18.1, 18.2, 18.3, 18.4_

  - [ ] 9.4 Audit and update GitHub Actions pipelines
    - Review `api-ci.yml` and `front-ci.yml` for steps referencing removed modules, scripts, or paths
    - Update `paths:` filters in `on:` section to list only existing directories/files
    - Remove or fix references to deleted scripts, Docker paths, or context paths
    - Update docker-compose paths from `deploy/` to `infra/docker/`
    - _Requirements: 19.1, 19.2, 19.3, 19.4_

  - [ ] 9.5 Create test data audit script
    - Create a read-only audit script that scans DynamoDB tables (`candidate_profiles`, `resumes`, `transactions`) and S3 bucket
    - Define criteria: `anon_test` userId prefix, fictitious email domains (`@example.com`, `@test.com`, `@mailinator.com`), corrupted records (missing required fields, broken S3 references)
    - Generate report with: resource type, primary key, identification criteria, creation date
    - Ensure script performs zero write operations (no DeleteItem, PutItem, UpdateItem, DeleteObject)
    - Output "no test data found" message if zero candidates identified
    - _Requirements: 20.1, 20.2, 20.3, 20.4, 20.5_

- [ ] 10. Final Checkpoint — Full build validation
  - Run `npm run build` in both `apps/front` and `apps/api` — zero errors
  - Run `npm test` in both `apps/front` and `apps/api` — all tests pass
  - Verify Docker build starts all 4 services without path errors
  - Grep codebase for references to removed modules (Telegram, AdminNotifications, MarketingImages, en.json, es.json)
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- This is a **subtractive sprint** — no new features, only removals and consolidation
- Property-based testing does NOT apply (no new pure functions with variable input/output)
- Validation strategy relies on TypeScript strict compilation (`next build`, `nest build`) as primary gate
- Each phase builds on the previous — API removals enable frontend cleanup, which enables i18n consolidation
- Checkpoints ensure incremental validation between phases
- API admin endpoints are preserved (Req 5.3) — only frontend admin pages are removed
- `TemplatePickerModal` is preserved for post-generation use (Req 3.5)
- Redirects 301 only for previously indexed URLs; operational routes return 404

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3", "1.4", "1.5", "1.6"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3", "3.4"] },
    { "id": 3, "tasks": ["5.1", "5.2", "5.4"] },
    { "id": 4, "tasks": ["5.3"] },
    { "id": 5, "tasks": ["7.1"] },
    { "id": 6, "tasks": ["7.2", "7.3"] },
    { "id": 7, "tasks": ["7.4", "7.5"] },
    { "id": 8, "tasks": ["9.1", "9.2", "9.3"] },
    { "id": 9, "tasks": ["9.4", "9.5"] }
  ]
}
```
