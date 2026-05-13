# Requirements: Resume Generation Flow Refactor

## Requirement 1: New Resume Page (Standalone)

### User Story
As a user, I want to access a dedicated "Novo currículo" page with a clear, compact form so that I can generate an optimized resume without being inside a modal overlay.

### Acceptance Criteria

1. **Given** the user navigates to `/app/resumes/new`, **when** the page loads, **then** a standalone page renders with a wide card containing the generation form (not a modal/dialog overlay).

2. **Given** the page is loaded, **when** the user views the form, **then** it contains: a job description textarea, a source input with file upload and text paste tabs, a target language selector (PT/EN/ES), credit consumption info showing current balance, and a "Gerar currículo otimizado" CTA button.

3. **Given** the page is loaded on desktop viewport (≥1024px), **when** the user views the layout, **then** a "Como funciona" side panel is visible alongside the form explaining the 4-step process (Entendemos a vaga → Lemos seu currículo → Adaptamos sem inventar → Você revisa e decide).

4. **Given** the page is loaded on mobile viewport (<1024px), **when** the user views the layout, **then** the side panel content is either hidden or collapsed below the form, and the form remains fully usable.

5. **Given** the user has not filled required fields (job description empty OR no source provided), **when** they attempt to submit, **then** the CTA button is disabled or submission is blocked with a validation message.

6. **Given** the user has filled all required fields, **when** they click "Gerar currículo otimizado", **then** a confirmation dialog appears showing credit consumption info before starting generation.

---

## Requirement 2: Generation Processing State

### User Story
As a user, I want clear feedback during resume generation so that I know the system is working and I don't accidentally trigger duplicate submissions.

### Acceptance Criteria

1. **Given** the user confirms generation, **when** processing begins, **then** the CTA button becomes disabled and the UI transitions to a processing state showing progress steps.

2. **Given** generation is in progress (GENERATING/ANALYZING states), **when** the user attempts any action that would trigger another generation, **then** the action is blocked (double-submit prevention).

3. **Given** generation is in progress, **when** the user clicks "Cancelar processo", **then** the API request is aborted, the form returns to its editable state with data preserved, and no credit is consumed.

4. **Given** generation fails due to an API error, **when** the error is displayed, **then** the form data (job description, source, language) is preserved and the user can retry without re-entering data.

---

## Requirement 3: Post-Generation Redirect and Analysis Modal

### User Story
As a user, I want to see an analysis of how well my generated resume aligns with the job description so that I can make informed decisions about reviewing or downloading it.

### Acceptance Criteria

1. **Given** generation completes successfully, **when** the resume and analysis are created, **then** the user is redirected to `/app/resumes?generatedResumeId={id}&showAnalysis=true`.

2. **Given** the resume list page loads with `generatedResumeId` and `showAnalysis=true` params, **when** the page renders, **then** the analysis modal opens automatically showing the generation analysis for that resume.

3. **Given** the analysis modal has opened, **when** the URL is inspected, **then** the `generatedResumeId` and `showAnalysis` params have been removed (cleaned) to prevent replay on refresh.

4. **Given** the user refreshes the page after the modal was opened and params were cleaned, **when** the page reloads, **then** the modal does NOT re-open (no replay behavior).

5. **Given** the analysis modal is open, **when** the user views its content, **then** it displays: alignment score (percentage), strengths list, attention points list, recommendations list, language used, template used, credits consumed, next step recommendation, and an ethical disclaimer ("A IA melhora sua apresentação, mas não inventa experiências. Revise tudo antes de enviar.").

6. **Given** the analysis modal is open, **when** the user clicks "Baixar PDF", **then** the PDF is generated/downloaded for the newly created resume using the current template.

7. **Given** the analysis modal is open, **when** the user clicks "Revisar no editor", **then** the user is navigated to `/app/resumes/{id}?mode=edit` with the resume loaded in the editor.

8. **Given** the analysis modal is open, **when** the user clicks "Fechar" or the X button, **then** the modal closes and the user remains on the resume list page with the new resume visible.

---

## Requirement 4: Analysis Persistence and Re-access

### User Story
As a user, I want to re-access the generation analysis at any time so that I can review alignment insights even after closing the initial modal.

### Acceptance Criteria

1. **Given** a resume was generated with analysis data, **when** the analysis is persisted, **then** it is stored in DynamoDB linked to the resume's ID and can be retrieved independently.

2. **Given** a resume has an associated analysis, **when** the user views the resume card in the list, **then** a "Ver análise" option appears in the card's dropdown menu.

3. **Given** the user clicks "Ver análise" on a resume card, **when** the action is triggered, **then** the analysis modal opens with the persisted analysis data for that resume.

4. **Given** a user requests analysis for a resume they don't own, **when** the API processes the request, **then** it returns a 403 Forbidden error (ownership validation via candidateProfile → userId).

5. **Given** a resume was generated but analysis generation failed, **when** the user views the resume card, **then** the "Ver análise" option is either hidden or shows an appropriate message indicating no analysis is available.

---

## Requirement 5: Analysis Agent (Backend)

### User Story
As the system, I want to generate alignment analysis via a dedicated lightweight AI agent so that analysis quality is independent from optimization and doesn't increase generation cost significantly.

### Acceptance Criteria

1. **Given** a resume is successfully optimized, **when** the system generates analysis, **then** it uses a separate `AnalysisAgentService` with its own prompt (not the optimization prompt).

2. **Given** the analysis agent is called, **when** it processes the request, **then** it uses the model configured via `GEMINI_MODEL_ANALYSIS` env var (defaulting to `gemini-2.5-flash`).

3. **Given** the analysis agent receives job description and optimized resume data, **when** it generates analysis, **then** it returns: alignmentScore (0-100), strengths (array), attentionPoints (array), and recommendations (array).

4. **Given** the analysis agent fails (timeout, AI error, invalid response), **when** the error occurs, **then** the resume creation is NOT affected — the resume is still returned successfully with `analysis: null`.

5. **Given** the analysis agent succeeds, **when** the response is validated, **then** alignmentScore is clamped to 0-100, and all arrays have at least 1 item.

---

## Requirement 6: Credit and Business Rules Preservation

### User Story
As a user, I want the credit system to work exactly as before so that I'm only charged for successful generations and refunded on failures.

### Acceptance Criteria

1. **Given** a generation is attempted, **when** it succeeds, **then** exactly 1 credit is consumed (existing `consumeCreditAtomic` behavior preserved).

2. **Given** a generation fails after credit consumption, **when** the error is caught, **then** the credit is refunded via `refundCredit` (existing behavior preserved).

3. **Given** the user has 0 credits, **when** they attempt to generate, **then** the contextual paywall opens instead of starting generation (existing behavior preserved).

4. **Given** the analysis generation adds latency, **when** the total request time is measured, **then** it does not exceed the existing rate limit window (5 req/min per user) and the analysis call does not count as a separate rate-limited request.

---

## Requirement 7: Backward Compatibility

### User Story
As a user, I want all existing resume features to continue working unchanged so that the refactor doesn't break my workflow.

### Acceptance Criteria

1. **Given** the refactor is deployed, **when** the user accesses existing resume editing (`/app/resumes/[id]`), **then** the editor, preview, template selection, inline editing, and autosave all function identically.

2. **Given** the refactor is deployed, **when** the user downloads a PDF from the editor or list, **then** the download flow (generate PDF → presigned URL → browser download) works identically.

3. **Given** the refactor is deployed, **when** the user deletes a resume, **then** the deletion flow works identically (confirmation modal → API call → list refresh).

4. **Given** the old URL pattern `/app/resumes?compose=1` is accessed, **when** the page loads, **then** it redirects to `/app/resumes/new` (backward compatibility redirect).

5. **Given** the refactor is deployed, **when** the resume list page loads, **then** all existing resume cards render correctly with their current actions (view, edit, download, delete, regenerate).
