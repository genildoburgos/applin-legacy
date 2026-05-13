# Tasks: Resume Generation Flow Refactor

## Task 1: Backend — Create AnalysisAgentService

- [x] 1.1 Create `apps/api/src/infrastructure/ai/analysis-agent/analysis-agent.service.ts` with system prompt for alignment analysis, using AiGatewayService with operation 'extract' (cheaper model)
- [x] 1.2 Create `apps/api/src/infrastructure/ai/analysis-agent/analysis-agent.types.ts` with `AnalyzeAlignmentInput` and `AnalyzeAlignmentOutput` interfaces
- [x] 1.3 Create `apps/api/src/infrastructure/ai/analysis-agent/analysis-agent.module.ts` exporting the service
- [x] 1.4 Add `GEMINI_MODEL_ANALYSIS` env var support (defaults to `gemini-2.5-flash`) in the service
- [x] 1.5 Add validation/normalization for AI response: clamp alignmentScore to 0-100, ensure arrays have at least 1 item, handle malformed responses gracefully
- [~] 1.6 Write unit tests for AnalysisAgentService with mocked AiGatewayService

## Task 2: Backend — Create ResumeAnalysis persistence layer

- [x] 2.1 Create `apps/api/src/core/resumes/entities/resume-analysis.entity.ts` with `ResumeAnalysisEntity` interface
- [x] 2.2 Create `apps/api/src/core/resumes/analysis.service.ts` with `create`, `getByResumeId`, and `existsForResume` methods using DynamoDB
- [x] 2.3 Add DynamoDB table configuration for `applin-resume-analyses` (partition key: `id`, GSI `ResumeIndex` on `resumeId`)
- [x] 2.4 Add `TABLE_RESUME_ANALYSES` env var support (defaults to `applin-resume-analyses`)
- [~] 2.5 Write unit tests for analysis.service.ts with mocked DynamoDB client

## Task 3: Backend — Integrate analysis into generation flow

- [x] 3.1 Modify `ResumesService.generateResumeFromFileOrText` to call `AnalysisAgentService.analyzeAlignment` after successful resume creation (non-fatal: catch errors and return `analysis: null`)
- [x] 3.2 Modify `ResumesService.createAtsResume` similarly to generate analysis after optimization
- [x] 3.3 Persist analysis via `AnalysisService.create` when analysis generation succeeds
- [x] 3.4 Update `GenerateAtsResumeResult` interface to include optional `analysis` field
- [x] 3.5 Update `GenerateResumeFromFileResponse` type in frontend types to include optional `analysis` field
- [~] 3.6 Write integration tests verifying: analysis is returned on success, resume is still returned when analysis fails

## Task 4: Backend — Add GET /resumes/:id/analysis endpoint

- [x] 4.1 Add `getAnalysis` method to `ResumesController` at `GET /resumes/:id/analysis`
- [x] 4.2 Implement ownership validation (fetch resume → fetch candidateProfile → check userId)
- [x] 4.3 Return 404 if no analysis exists for the resume
- [x] 4.4 Return 403 if user doesn't own the resume
- [x] 4.5 Add Swagger/OpenAPI decorators for the new endpoint
- [~] 4.6 Write controller tests for the new endpoint (success, 404, 403 cases)

## Task 5: Frontend — Create standalone /app/resumes/new page

- [~] 5.1 Replace the current redirect in `apps/front/src/app/app/resumes/new/page.tsx` with a full page component that renders the generation form (you can see de edit resume page to get insights and padronizen my app)
- [x] 5.2 Create `NewResumePageContent` component with wide card layout containing the form and side panel
- [x] 5.3 Implement the "Como funciona" side panel with the 4-step explanation and credit info
- [x] 5.4 Integrate existing `GuidedHeroForm` component (or refactor it) within the new page layout using `widthVariant="wide"`
- [x] 5.5 Add responsive behavior: side panel visible on desktop (≥1024px), hidden/collapsed on mobile
- [x] 5.6 Add "Voltar" button that navigates back to `/app/resumes`
- [x] 5.7 Integrate the confirmation dialog (existing from NewGenerationState) before starting generation

## Task 6: Frontend — Update generation flow to redirect with analysis

- [x] 6.1 Update `useResumeGeneration` hook's `onSuccess` callback to accept analysis data from the API response
- [x] 6.2 Store analysis in sessionStorage keyed by resumeId before redirecting
- [x] 6.3 Change post-generation redirect from `/app/resumes/${resumeId}` to `/app/resumes?generatedResumeId=${resumeId}&showAnalysis=true`
- [x] 6.4 Update `resumesService.generateResumeFromFile` return type to include optional `analysis` field
- [x] 6.5 Update `resumesService.generateResume` return type similarly
- [x] 6.6 Add `getAnalysis(resumeId: string)` method to `resumesService` calling `GET /resumes/:id/analysis`

## Task 7: Frontend — Create AnalysisModal component

- [x] 7.1 Create `apps/front/src/components/app/AnalysisModal.tsx` with Dialog/modal structure
- [x] 7.2 Implement alignment score display (percentage with visual indicator/progress ring)
- [x] 7.3 Implement strengths, attention points, and recommendations lists
- [x] 7.4 Implement metadata section (language, template, credits used, next step recommendation)
- [x] 7.5 Implement ethical disclaimer footer text
- [x] 7.6 Implement three action buttons: "Fechar" (tertiary), "Revisar no editor" (secondary), "Baixar PDF" (primary)
- [x] 7.7 Handle loading state (skeleton/spinner while fetching analysis)
- [x] 7.8 Handle null/error state (analysis unavailable message)

## Task 8: Frontend — Integrate analysis modal into resume list page

- [x] 8.1 Create `usePostGenerationAnalysis` hook that detects URL params, loads analysis from sessionStorage or API, and opens modal
- [x] 8.2 Integrate `usePostGenerationAnalysis` hook into `ResumeListState` component
- [x] 8.3 Clean URL params (`generatedResumeId`, `showAnalysis`) after modal opens using `router.replace`
- [x] 8.4 Highlight the newly generated resume card (existing `recentResumeId` logic can be reused)
- [x] 8.5 Wire "Baixar PDF" action in modal to existing download flow (`useResumeExport` or direct PDF generation)
- [x] 8.6 Wire "Revisar no editor" action to navigate to `/app/resumes/{id}?mode=edit`

## Task 9: Frontend — Add "Ver análise" to ResumeCard menu

- [x] 9.1 Add `hasAnalysis` prop to `ResumeCard` component (derived from resume list data or a separate check)
- [x] 9.2 Add "Ver análise" menu item to the card's dropdown menu (conditionally shown when analysis exists)
- [x] 9.3 Add `onViewAnalysis` callback prop to `ResumeCard`
- [x] 9.4 In `ResumeListState`, handle `onViewAnalysis` by fetching analysis from API and opening `AnalysisModal`
- [x] 9.5 Update resume list API response or add a flag indicating whether analysis exists for each resume

## Task 10: Frontend — Remove old modal-based creation flow from list page

- [x] 10.1 Remove the Sheet/Dialog-based creation flow from `ResumeListState` (the `isCreateOpen` state, Sheet/Dialog components)
- [x] 10.2 Update "Novo currículo" button in `ResumeListState` to navigate to `/app/resumes/new` instead of opening the modal
- [x] 10.3 Update `?compose=1` handling to redirect to `/app/resumes/new` (backward compatibility)
- [x] 10.4 Remove unused imports and state related to the old modal flow
- [x] 10.5 Verify that the "regenerate" flow from resume cards still works (may need to navigate to `/app/resumes/new` with pre-filled data)

## Task 11: Analytics and instrumentation

- [x] 11.1 Add `novo_curriculo_aberto` event when `/app/resumes/new` page loads
- [x] 11.2 Add `analise_pos_geracao_visualizada` event when analysis modal opens after generation
- [x] 11.3 Add `clicou_revisar_no_editor` event when "Revisar no editor" is clicked in analysis modal
- [x] 11.4 Add `clicou_baixar_pdf` event when "Baixar PDF" is clicked in analysis modal (if not already tracked)
- [x] 11.5 Add `modal_analise_fechado` event when analysis modal is closed
- [x] 11.6 Add `ver_analise_clicado` event when "Ver análise" is clicked from resume card menu

## Task 12: Testing and validation

- [~] 12.1 Write E2E or integration test: full generation flow from `/app/resumes/new` → redirect → modal opens
- [~] 12.2 Write test: analysis modal displays correct data from API response
- [~] 12.3 Write test: URL params are cleaned after modal opens (no replay on refresh)
- [~] 12.4 Write test: "Ver análise" fetches and displays persisted analysis
- [~] 12.5 Verify existing tests still pass (editor, download, delete, autosave flows)
- [~] 12.6 Manual testing: responsive layout on mobile and desktop viewports
