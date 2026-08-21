# Implementation Plan: Kit Candidatura Flow

## Overview

This plan implements the Kit Candidatura wizard flow — a step-by-step modal at `/kitCandidatura` in the Applin frontend. The implementation follows the feature module pattern under `apps/front/src/features/kit-candidatura/`, using Zustand for state management, localStorage for draft persistence with 7-day TTL, and reusing existing Canvas API services. The UI uses shadcn Dialog + Drawer for responsive modal behavior and fast-check for property-based tests.

## Tasks

- [x] 1. Set up feature module structure and domain types
  - [x] 1.1 Create domain types and step definitions
    - Create `features/kit-candidatura/domain/kit-candidatura.types.ts` with `KitCandidaturaStep`, `KitCandidaturaSituation`, `KitCandidaturaExperience`, `KitCandidaturaDraft`, `KitCandidaturaStepMeta`, and `PersistedKitCandidaturaDraft` interfaces
    - Create `features/kit-candidatura/domain/kit-candidatura.steps.ts` with `KIT_CANDIDATURA_STEPS` metadata array and `KIT_STEPS_ORDER` step ordering
    - Create `features/kit-candidatura/domain/index.ts` barrel export
    - _Requirements: 4.1, 4.2, 6.2, 7.2_

  - [x] 1.2 Create constants and validation utilities
    - Create `features/kit-candidatura/lib/constants.ts` with storage key (`applin-kit-candidatura-draft`), max file size (5MB), polling config (1s interval, 120s max), draft TTL (7 days in ms)
    - Create `features/kit-candidatura/lib/validation.ts` with `validateEmail`, `validateJobDescription` (50–10000 chars), `validateResumeText` (100–50000 chars), `validateFile` (PDF/DOCX, ≤5MB), and `validateTextLength` functions
    - _Requirements: 2.2, 5.3, 8.2, 9.2, 9.3, 9.9, 9.10_

  - [x]* 1.3 Write property tests for validation utilities
    - **Property 1: Email validation correctness** — For any string, email validation returns true iff it contains exactly one `@`, at least one char before `@`, and domain has at least one `.`
    - **Property 5: Text length bounded validation** — For any string and bounds [min, max], validation returns true iff trimmed length is within bounds
    - **Property 6: File upload validation** — For any MIME type and size, file validation returns true iff MIME is PDF/DOCX and size ≤ 5MB
    - **Validates: Requirements 2.2, 5.3, 8.2, 9.2, 9.3, 9.9, 9.10**

- [x] 2. Implement draft storage layer
  - [x] 2.1 Create localStorage draft persistence service
    - Create `features/kit-candidatura/storage/draftStorage.ts` with `saveDraft`, `loadDraft`, `clearDraft`, `isDraftExpired` functions
    - Implement `PersistedKitCandidaturaDraft` envelope with version, savedAt, expiresAt fields
    - Handle localStorage unavailability gracefully (silent degradation per Req 12.6)
    - Implement TTL check: if `Date.now() > expiresAt`, clear and return null
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7_

  - [x]* 2.2 Write property tests for draft storage
    - **Property 2: Draft persistence round-trip** — For any valid KitCandidaturaDraft, serializing to localStorage and deserializing produces a deeply equal object
    - **Property 9: Draft TTL expiry validation** — For any (savedAt, now) pair, draft is valid iff draftId is non-empty AND (now - savedAt) ≤ 604800000ms
    - **Validates: Requirements 2.6, 6.4, 7.4, 8.3, 9.7, 12.3, 12.4**

- [x] 3. Implement Zustand store
  - [x] 3.1 Create the Kit Candidatura Zustand store
    - Create `features/kit-candidatura/store/useKitCandidaturaStore.ts` implementing `KitCandidaturaStoreState` interface
    - Implement step FSM: `openModal`, `closeModal`, `setStep`, `goNext`, `goBack` with correct step ordering from `KIT_STEPS_ORDER`
    - Implement `updateDraft`, `persistDraft` (calls draftStorage), `hydrateFromStorage`, `clearDraft`, `resetFlow`
    - Implement `setGenerationStatus` and `setError` for API flow state
    - Generate idempotency keys (UUID v4) on draft initialization for `createIdempotencyKey` and `finalizeIdempotencyKey`
    - _Requirements: 5.5, 6.3, 6.4, 6.5, 7.3, 7.4, 7.7, 8.3, 8.4, 8.6, 13.1, 13.5_

  - [x]* 3.2 Write property tests for store step navigation
    - **Property 4: Single-select option group mutual exclusivity** — For any sequence of selections within situation or experience options, exactly one option remains selected (the last chosen)
    - **Property 10: Idempotency key constraints and reuse** — For any generated key, length is 16–128 chars; for retries, the same key is reused
    - **Validates: Requirements 6.1, 7.1, 13.1, 13.5**

- [x] 4. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Implement analytics hook
  - [x] 5.1 Create analytics tracking hook
    - Create `features/kit-candidatura/hooks/useKitCandidaturaAnalytics.ts`
    - Implement `kit_candidatura_step_viewed` event (fires once per step render, deduplicates on re-render)
    - Implement `kit_candidatura_step_back_clicked` event
    - Implement `kit_candidatura_draft_created` and `kit_candidatura_completed` events
    - Use `trackEvent` from `@/lib/analytics`; silent failure if dispatch fails
    - _Requirements: 17.1, 17.2, 17.3, 17.4, 17.5_

  - [x]* 5.2 Write property test for analytics deduplication
    - **Property 11: Analytics step-viewed event deduplication** — For any sequence of re-renders of the same step, the event fires exactly once until the user navigates away and returns
    - **Validates: Requirements 17.1**

- [x] 6. Implement shared UI components
  - [x] 6.1 Create StepNavigation and CloseConfirmation components
    - Create `features/kit-candidatura/components/shared/StepNavigation.tsx` with Continue and Back buttons, sticky footer, `bg-brand` for Continue button
    - Create `features/kit-candidatura/components/shared/CloseConfirmation.tsx` with confirmation dialog (confirm-close + cancel options)
    - _Requirements: 3.6, 3.11, 14.1, 15.1, 15.2, 15.3, 15.4_

  - [x] 6.2 Create KitCandidaturaStepProgress component
    - Create `features/kit-candidatura/components/KitCandidaturaStepProgress.tsx`
    - Render progress bar with filled width = `Math.round((current / total) * 100)%` using `bg-brand` token
    - Display "Etapa {current} de {total} — {label}" text (label truncated to 40 chars)
    - Show horizontal step label list on ≥768px viewports, hide on mobile
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 14.2_

  - [x]* 6.3 Write property test for step progress computation
    - **Property 3: Step progress computation** — For any step index (1 ≤ current ≤ total), progress width equals `Math.round((current / total) * 100)%` and label matches expected pattern
    - **Validates: Requirements 4.1, 4.2**

- [x] 7. Implement KitCandidaturaModal shell
  - [x] 7.1 Create responsive modal component (Dialog/Drawer)
    - Create `features/kit-candidatura/components/KitCandidaturaModal.tsx`
    - Use shadcn `Dialog` on ≥640px viewports, `Drawer` (bottom sheet) on <640px
    - Implement focus trap, Escape key handling, body scroll lock
    - Include close button with accessible "Fechar" label
    - Wire close confirmation when draft has data beyond Step 1
    - Integrate `KitCandidaturaStepProgress` in the header
    - Implement step router rendering the correct step component based on store state
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.7, 3.8, 3.9, 3.10, 15.1, 15.2, 15.3, 15.4, 16.1, 16.2, 16.5, 16.6_

- [x] 8. Implement wizard step components (Steps 1–4)
  - [x] 8.1 Create EmailStep component
    - Create `features/kit-candidatura/components/steps/EmailStep.tsx`
    - Pre-fill email from store, allow editing (max 254 chars)
    - Validate email format, show inline error if invalid, disable Continue while invalid
    - On Continue: persist to draft and advance to situation step
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

  - [x] 8.2 Create SituationStep component
    - Create `features/kit-candidatura/components/steps/SituationStep.tsx`
    - Render 5 mutually exclusive options mapped to `KitCandidaturaSituation` values
    - Pre-select from draft if value exists; disable Continue until selection made
    - On Continue: persist to draft; Back returns to Step 1
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_

  - [x] 8.3 Create ExperienceStep component
    - Create `features/kit-candidatura/components/steps/ExperienceStep.tsx`
    - Render 5 mutually exclusive options mapped to `KitCandidaturaExperience` values
    - Pre-select from draft if value exists; enable Continue on selection
    - On Continue: persist to draft; Back returns to Step 2
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

  - [x] 8.4 Create JobStep component
    - Create `features/kit-candidatura/components/steps/JobStep.tsx`
    - Multi-line text area with placeholder "Cole aqui a descrição da vaga que deseja se candidatar"
    - Validate 50–10000 chars (trimmed); show inline error if < 50 chars
    - Pre-populate from draft on return; persist on Continue/Back navigation
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

- [x] 9. Implement wizard step components (Steps 5–7)
  - [x] 9.1 Create ResumeStep component
    - Create `features/kit-candidatura/components/steps/ResumeStep.tsx`
    - Two mutually exclusive modes: file upload and text paste
    - File upload: accept PDF/DOCX, max 5MB, show filename + remove button
    - Text paste: 100–50000 chars validation
    - Switching modes clears the other; persist resume data to draft
    - Back returns to Step 4
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 9.8, 9.9, 9.10, 9.11_

  - [x]* 9.2 Write property test for resume mode mutual exclusivity
    - **Property 7: Resume input mode mutual exclusivity** — For any sequence of mode switches, switching to one mode clears the other, resulting in exactly one mode having content
    - **Validates: Requirements 9.1**

  - [x] 9.3 Create PlansStep component
    - Create `features/kit-candidatura/components/steps/PlansStep.tsx`
    - Display plan options with prices from billing config
    - Integrate payment: Mercado Pago (Brazil) / Stripe (international) via existing checkout component
    - On plan selection: call `preparePublicDraft` from Canvas API services to create draft with idempotency key
    - On payment success: advance to Conclusion step
    - Handle payment failure: show error, preserve selections, allow retry
    - Handle billing config failure: "Plans temporarily unavailable" message
    - Back returns to Step 5
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 13.1, 13.6_

  - [x] 9.4 Create ConclusionStep component
    - Create `features/kit-candidatura/components/steps/ConclusionStep.tsx`
    - On load: call finalize endpoint with idempotency key and `x-resume-edit-token` header
    - Poll recovery endpoint at 1s intervals, max 120s
    - Display loading state (QUEUED/PROCESSING), success state (COMPLETED), or error state (FAILED)
    - On timeout (120s): stop polling, show timeout message with email notification info
    - On failure: show retry button that re-initiates finalization
    - No Back button; clear draft on success
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6, 11.7, 11.8, 12.5, 13.2, 13.3, 13.4, 13.7, 13.8_

  - [x]* 9.5 Write property test for polling termination
    - **Property 8: Polling termination at maximum duration** — For any sequence of non-terminal poll responses, the poller stops after 120 polls (120 seconds) and transitions to timeout state
    - **Validates: Requirements 11.6, 11.8, 13.3**

- [x] 10. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 11. Implement orchestration hook and start section
  - [x] 11.1 Create useKitCandidaturaFlow hook
    - Create `features/kit-candidatura/hooks/useKitCandidaturaFlow.ts`
    - Orchestrate modal open/close, draft hydration on page load, resume prompt logic
    - Handle draft recovery prompt (resume vs start new)
    - _Requirements: 2.3, 2.6, 2.7, 12.2, 12.3, 12.7_

  - [x] 11.2 Create KitCandidaturaStartSection component
    - Create `features/kit-candidatura/components/KitCandidaturaStartSection.tsx`
    - Email input with label, max 254 chars, inline validation
    - Primary action button with `bg-brand`, disabled when email invalid/empty
    - On valid submission: persist email to draft, open modal
    - Show inline error on invalid submit; clear error on valid edit
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 14.4_

- [x] 12. Create the Next.js page route
  - [x] 12.1 Create /kitCandidatura page
    - Create `app/(pt)/kitCandidatura/page.tsx` with metadata (title ≤60 chars, description ≤160 chars, PT-BR)
    - Set `robots: { index: false, follow: true }` (noindex, follow)
    - Render `KitCandidaturaStartSection` as sole content
    - Inherit `(pt)` route group layout with `metadataBase: https://applin.com.br`
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 13. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document using fast-check
- Unit tests validate specific examples and edge cases
- The implementation reuses `preparePublicDraft` and `generatePublicResume` from `features/canvas/generation/resume-generation.service.ts`
- All styling uses Tailwind design tokens (`bg-brand`, `--primary`) — no hardcoded colors
- Prices always sourced from `@/lib/billing` constants

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["1.3", "2.1"] },
    { "id": 2, "tasks": ["2.2", "3.1"] },
    { "id": 3, "tasks": ["3.2", "5.1"] },
    { "id": 4, "tasks": ["5.2", "6.1", "6.2"] },
    { "id": 5, "tasks": ["6.3", "7.1"] },
    { "id": 6, "tasks": ["8.1", "8.2", "8.3", "8.4"] },
    { "id": 7, "tasks": ["9.1", "9.3"] },
    { "id": 8, "tasks": ["9.2", "9.4"] },
    { "id": 9, "tasks": ["9.5", "11.1"] },
    { "id": 10, "tasks": ["11.2"] },
    { "id": 11, "tasks": ["12.1"] }
  ]
}
```
