# Implementation Plan: Streaming Result Page

## Overview

Transform the Canvas resume optimization UX from a single-page loading pattern into a two-page flow with simulated streaming. On form submission, persist `InputPayload` to localStorage, redirect to `/canvas/resultado`, display animated skeletons, call the Generation API, and progressively reveal sections with Framer Motion stagger animations. All changes are frontend-only (Next.js 16, TypeScript, Tailwind CSS, Framer Motion).

## Tasks

- [ ] 1. Set up interfaces, types, and localStorage utilities
  - [ ] 1.1 Create shared interfaces and constants for the streaming result page
    - Create `apps/front/src/components/canvas/resultTypes.ts`
    - Define `InputPayload`, `ResultPageStatus`, `RevealSection`, `REVEAL_ORDER`, `RevealConfig`, `ResultError`, and `INPUT_PAYLOAD_KEY` constant
    - _Requirements: 2.1, 3.2, 5.1, 6.1_

  - [ ] 1.2 Implement localStorage utilities for InputPayload persistence
    - Add `persistInputPayload`, `readInputPayload`, `clearInputPayload` functions to `apps/front/src/components/canvas/canvasRecovery.ts`
    - Export the new `INPUT_PAYLOAD_KEY` constant
    - Implement 10-minute TTL check in `readInputPayload`
    - _Requirements: 2.1, 2.2, 9.1_

  - [ ] 1.3 Implement file base64 encoding/decoding utilities
    - Create `apps/front/src/components/canvas/fileEncoding.ts`
    - Implement `fileToBase64` (File → base64 data URI) and `base64ToFile` (data URI → File)
    - _Requirements: 2.2_

  - [ ]* 1.4 Write property test for InputPayload serialization round-trip
    - **Property 1: Input_Payload serialization round-trip**
    - Install `fast-check` as a dev dependency
    - Generate random valid InputPayload objects and verify `readInputPayload(persistInputPayload(payload))` produces structurally equivalent result
    - **Validates: Requirements 1.1, 2.1**

  - [ ]* 1.5 Write property test for file binary encoding round-trip
    - **Property 2: File binary encoding round-trip**
    - Generate random byte arrays (≤5MB), encode via `fileToBase64`, decode via `base64ToFile`, verify byte-identical result
    - **Validates: Requirements 2.2**

- [ ] 2. Modify CanvasFlow to persist payload and redirect
  - [ ] 2.1 Refactor CanvasFlow.tsx submission to persist and redirect
    - Replace inline API call in `handleGenerate` with: serialize InputPayload to localStorage (using `persistInputPayload`), then `router.push('/canvas/resultado')`
    - Remove `GeneratingSteps` import and rendering during `isGenerating` state
    - Remove `SkeletonPreview` usage during `isGenerating` state
    - Retain post-generation result display when Canvas_State is present (restored session)
    - _Requirements: 1.1, 1.2, 1.3, 8.1, 8.2, 8.3_

  - [ ]* 2.2 Write property test for input validation correctness
    - **Property 3: Input validation correctness**
    - Generate random combinations of email, jobDescription, file presence, rawText and verify validation function returns true iff: valid email format, non-empty trimmed jobDescription, and at least one of file/rawText present
    - **Validates: Requirements 1.2**

- [ ] 3. Checkpoint — Validate core utilities and CanvasFlow changes
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 4. Create the Result Page route and orchestrator component
  - [ ] 4.1 Create the Next.js App Router page at `/canvas/resultado`
    - Create `apps/front/src/app/canvas/resultado/page.tsx` as a server component with static metadata
    - Wrap `ResultFlow` client component with Suspense boundary
    - _Requirements: 3.1_

  - [ ] 4.2 Implement the ResultFlow client component state machine
    - Create `apps/front/src/components/canvas/ResultFlow.tsx`
    - Implement state machine with statuses: `loading`, `revealing`, `complete`, `error`, `recovering`
    - On mount: check for recovery URL params (`resumeId`, `token`) → recovery flow; otherwise read InputPayload → generation flow; if neither → redirect to `/canvas`
    - Dispatch `POST /resumes/public/generate` with reconstructed FormData (using `base64ToFile` for file)
    - Handle 120s timeout via AbortController, 429 throttle detection, generic errors
    - On success: trigger reveal sequence, persist Canvas_State, clear InputPayload
    - _Requirements: 3.2, 3.3, 6.1, 6.2, 6.3, 6.4, 7.1, 7.2, 7.3, 7.4, 9.1, 9.2, 9.3_

  - [ ]* 4.3 Write property test for error state transition
    - **Property 5: Error state replaces loading state**
    - Generate random HTTP error responses and verify state transitions from `loading` to `error` with valid `ResultError` object containing non-empty message and valid type
    - **Validates: Requirements 6.1**

  - [ ]* 4.4 Write property test for Canvas_State persistence
    - **Property 6: Canvas_State persistence with required fields and TTL**
    - Generate random successful generation data and verify persisted Canvas_State contains all required fields (resumeId, previewData, analysisData, publicEditToken, savedAt) with savedAt within 1s of current time
    - **Validates: Requirements 7.4, 9.2**

  - [ ]* 4.5 Write property test for InputPayload cleanup after success
    - **Property 7: Input_Payload cleanup after successful generation**
    - Generate random successful responses, run success handler, verify InputPayload no longer exists in localStorage
    - **Validates: Requirements 9.1**

- [ ] 5. Create skeleton and section reveal components
  - [ ] 5.1 Create ResultSkeleton component
    - Create `apps/front/src/components/canvas/ResultSkeleton.tsx`
    - Render 4 skeleton sections (Score, Improvements, Keywords, Preview) with Tailwind pulse animations
    - Integrate `GeneratingSteps` for rotating progress messages during loading
    - _Requirements: 4.1, 4.2, 4.3_

  - [ ] 5.2 Create SectionReveal Framer Motion wrapper component
    - Create `apps/front/src/components/canvas/SectionReveal.tsx`
    - Implement fade-in + slide-from-bottom animation using Framer Motion variants
    - Accept children and control visibility via `isVisible` prop
    - _Requirements: 5.2, 5.3_

  - [ ]* 5.3 Write property test for section reveal ordering
    - **Property 4: Section reveal ordering**
    - Generate random valid API responses and verify reveal sequence always produces sections in exact order [Score, Improvements, Keywords, Preview]
    - **Validates: Requirements 5.1**

- [ ] 6. Checkpoint — Validate page route and skeleton components
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 7. Implement result section components
  - [ ] 7.1 Create ScoreSection component
    - Create `apps/front/src/components/canvas/sections/ScoreSection.tsx`
    - Render alignment score with circular progress indicator
    - Accept analysis data props from ResultFlow
    - _Requirements: 5.1, 5.4_

  - [ ] 7.2 Create ImprovementsSection component
    - Create `apps/front/src/components/canvas/sections/ImprovementsSection.tsx`
    - Render improvement suggestions list from analysis data
    - _Requirements: 5.1, 5.4_

  - [ ] 7.3 Create KeywordsSection component
    - Create `apps/front/src/components/canvas/sections/KeywordsSection.tsx`
    - Render strengths/keywords from analysis data
    - _Requirements: 5.1, 5.4_

  - [ ] 7.4 Create PreviewSection component with checkout CTA
    - Create `apps/front/src/components/canvas/sections/PreviewSection.tsx`
    - Reuse `ResumePreviewCanvas` for PDF preview
    - Include checkout CTA and payment options consistent with existing CanvasFlow checkout experience
    - _Requirements: 5.1, 5.4_

- [ ] 8. Wire components together and integrate reveal sequence
  - [ ] 8.1 Integrate section components into ResultFlow with staggered reveal
    - Wire ScoreSection, ImprovementsSection, KeywordsSection, PreviewSection into ResultFlow
    - Wrap each in SectionReveal with 400ms stagger delay between sections
    - Show checkout CTA only after all sections revealed (status = `complete`)
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ] 8.2 Implement session recovery flow in ResultFlow
    - Handle `resumeId` + `token` URL params: fetch via `GET /resumes/public/:resumeId` with `x-resume-edit-token` header
    - On success: persist to Canvas_State, run Progressive_Reveal
    - On 410/401: show expired message, redirect to `/canvas` after 3s
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

  - [ ] 8.3 Implement error UI and "Start Over" action in ResultFlow
    - Replace skeleton with error message on API failure
    - Show retry button, "Voltar ao formulário" button (preserves InputPayload for pre-fill)
    - Handle 429 throttle countdown, timeout message with WhatsApp link
    - Implement "Start Over" clearing both Canvas_State and InputPayload
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 9.3_

  - [ ]* 8.4 Write unit tests for ResultFlow error classification
    - Test 429 → throttle type, 410/401 → session_expired type, timeout → timeout type, generic → generic type
    - _Requirements: 6.1, 6.2, 6.3_

- [ ] 9. Final checkpoint — Full integration validation
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- All code uses TypeScript with strict types (no `any`), Tailwind CSS for styling, and Framer Motion for animations
- The backend `POST /resumes/public/generate` endpoint remains unchanged — all changes are frontend-only
- `fast-check` library needs to be installed as a dev dependency for property-based tests

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3"] },
    { "id": 2, "tasks": ["1.4", "1.5", "2.1"] },
    { "id": 3, "tasks": ["2.2", "4.1"] },
    { "id": 4, "tasks": ["4.2", "5.1", "5.2"] },
    { "id": 5, "tasks": ["4.3", "4.4", "4.5", "5.3", "7.1", "7.2", "7.3", "7.4"] },
    { "id": 6, "tasks": ["8.1", "8.2", "8.3"] },
    { "id": 7, "tasks": ["8.4"] }
  ]
}
```
