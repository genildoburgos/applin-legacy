# Tier Restrictions and Optimization Improvements Implementation Plan

> Status: implemented.  
> This file is kept as historical context and aligned below with the current API behavior.

## Goal Description
Implement fine-grained tiering permissions directly into the resume generation lifecycle, removing the deprecated "Applin Seal" (watermark) logic, and securely guarding the WhatsApp support link by `accountPlan`.

## Current Baseline (API)
- Renderer template gating by `accountPlan`:
- `FREE`: `minimalist`
- `CLASSIC`: `minimalist|harvard|professional`
- `ELITE`: `minimalist|harvard|professional|linkedin|modern`
- `POST /renderer/resume/:id/pdf` only generates/reuses persisted artifact and returns status metadata.
- Download URL is retrieved separately at `GET /resumes/:id/download-url` (optional `expiresInSeconds`).
- Resume PDF lifecycle includes `contentVersion`, `pdfStatus`, `pdfTemplate`, `pdfVersion`, `pdfGeneratedAt`, invalidation on update and S3 cleanup on delete.

## Proposed Changes

### 1. Renderer templates
- **[MODIFY]**: Remove deprecated `minimalist-free` template and keep `minimalist` as the free-tier template.
- **[MODIFY]**: Ensure watermark logic remains fully removed from active templates.

### 2. [api/src/infrastructure/renderer/services/pdf-renderer.service.ts](file:///home/genildo/%C3%81rea%20de%20trabalho/applin/api/src/infrastructure/renderer/services/pdf-renderer.service.ts)
- **[MODIFY]**: Locate logic associating `hasApplinSeal` or restrictions and ensure we remove any mention of injecting or validating the seal. We will also refine the `FREE` restricting logic (now the restriction is enforced earlier in AI generation, but we keep the Renderer safety check).

### 3. [api/src/core/app-config/app-config.controller.ts](file:///home/genildo/%C3%81rea%20de%20trabalho/applin/api/src/core/app-config/app-config.controller.ts) & [app-config.service.ts](file:///home/genildo/%C3%81rea%20de%20trabalho/applin/api/src/core/app-config/app-config.service.ts)
- **[MODIFY]**: Update the `appConfig` retrieval to conditionally return the `supportUrl` ONLY when the user's `accountPlan === 'ELITE'`. I will do this by manually decoding the bearer token inside the controller if `req.headers.authorization` is provided (since [AuthGuard](file:///home/genildo/%C3%81rea%20de%20trabalho/applin/api/src/core/auth/guard/auth.guard.ts#14-62) might skip it as public) and checking the user's plan.

### 4. [api/src/core/resumes/resumes.service.ts](file:///home/genildo/%C3%81rea%20de%20trabalho/applin/api/src/core/resumes/resumes.service.ts) ([createAtsResume](file:///home/genildo/%C3%81rea%20de%20trabalho/applin/api/src/core/resumes/resumes.service.ts#106-215))
- **[MODIFY]**: Fetch the user's profile and `accountPlan`. 
  - If `accountPlan === 'FREE'`: Set `targetLanguage = 'pt'` and inject `template_key = 'minimalist'` explicitly into the `resumeData`, overriding any other selection.
  - If `accountPlan === 'CLASSIC'`: Ensure `template_key` belongs to `['minimalist', 'harvard', 'professional']` if sent; else set a default from that pool. 
  - If `accountPlan === 'ELITE'`: Pass an `enableAdvancedTips: true` flag to [OptimizationAgentService](file:///home/genildo/%C3%81rea%20de%20trabalho/applin/api/src/infrastructure/ai/optimization-agent/optimization-agent.service.ts#71-141).

### 5. [api/src/infrastructure/ai/optimization-agent/optimization-agent.service.ts](file:///home/genildo/%C3%81rea%20de%20trabalho/applin/api/src/infrastructure/ai/optimization-agent/optimization-agent.service.ts)
- **[MODIFY]**: Update `OPTIMIZER_SYSTEM_PROMPT` to instruct the AI to generate keys `atsScore` (0-100) and `improvementTips` (Array of Strings) in the JSON root ONLY if `enableAdvancedTips` is true.

## Verification Plan

### Automated Tests
- Run `npm run test` targeting resumes and app config services.
- Ensure the Mock items for the `resumes.service.spec.ts` have updated fields according to the new changes.

### Manual Verification
- After generating a Resume as an ELITE user, verify that `atsScore` and `improvementTips` are generated.
- Verify that `GET /app/config` unauthenticated and authenticating with FREE account yields `supportUrl: null`, while an ELITE token yields the WhatsApp link.
- Assure PDF rendering no longer returns a watermark in active templates.
