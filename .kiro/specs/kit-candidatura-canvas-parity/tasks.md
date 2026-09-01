# Implementation Plan: Kit Candidatura Canvas Parity

## Overview

Incremental enhancement of the Kit Candidatura modal by importing Canvas social proof, real PDF preview, and generation UX components. Implementation follows priority order: PlansStep social proof → ResumeStep PDF preview → ConclusionStep generation UX → checkout tracking. All changes are frontend-only within `apps/front/src`, using existing dependencies only.

## Tasks

- [ ] 1. PlansStep social proof and bold CTA
  - [ ] 1.1 Add extended plan features configuration and render feature lists per plan card
    - Create `PLAN_FEATURES` constant (outside PlansStep component) mapping each `PlanId` to its feature strings array
    - Render each feature as a Check icon + text in plan cards
    - On viewports < 640px, show feature list only for the selected plan
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5_

  - [ ] 1.2 Add Product Hunt badge and candidate metrics social proof row
    - Render inline SVG Product Hunt logo (max-height 16px), five filled Star icons (max-height 12px each), "5.0" text, and "+1.800 currículos gerados" in a single horizontal row
    - Stack below badge on viewports < 640px
    - Position between plan cards grid and ATS marquee in DOM order
    - _Requirements: 2.1, 2.2, 2.3, 2.4_

  - [ ] 1.3 Add animated ATS platforms marquee
    - Render horizontally scrolling marquee with platform names (Gupy, LinkedIn, InfoJobs, Catho, Indeed, Vagas.com, Sólides) duplicated for seamless loop
    - Apply 40px edge fade gradients on both sides via CSS pseudo-elements
    - Use CSS `@keyframes` with `translateX(0%)` to `translateX(-50%)`, linear timing, infinite, 25s duration
    - Container uses `overflow: hidden`
    - _Requirements: 3.1, 3.2, 3.3_

  - [ ] 1.4 Add testimonial carousel with auto-rotation
    - Import `testimonials` array from `@/config/landing-config.ts`
    - Render testimonial text, author name, context, and photo (or initials in circular placeholder when no image)
    - Display five filled Star icons above testimonial text
    - Render N navigation dots (brand color for active dot)
    - Auto-rotate every 6s; reset timer on manual navigation (arrow/dot click)
    - Wrap to first testimonial after last
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 11.3_

  - [ ] 1.5 Implement bold CTA button with plan name and dynamic price
    - Create `CTA_LABELS` mapping per PlanId
    - Render CTA text as `"${label} · ${formatPlanPrice(planId, region, lang)}"` in uppercase, bold, min-height 3.2rem
    - Use Button variant "brand" with `shadow-lg shadow-brand/20`, `tracking-[0.1em]`, `rounded-xl`
    - Loading state: spinner + "Otimizando...", button disabled
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [ ]* 1.6 Write property tests for PlansStep social proof
    - **Property 1: Testimonial rendering completeness** — generate arbitrary TestimonialItem objects, verify text/name/context/image-or-initials rendered
    - **Validates: Requirements 1.2**
    - **Property 2: Navigation dots count parity** — generate arrays of 1–20 items, verify exactly N dots with 1 active
    - **Validates: Requirements 1.6**
    - **Property 3: CTA text format correctness per plan** — generate from 3 PlanId values, verify label + " · " + price format
    - **Validates: Requirements 4.1, 4.2, 4.3**
    - **Property 6: Feature item rendering correctness** — generate plan IDs, verify each feature string rendered with Check icon
    - **Validates: Requirements 10.4**

  - [ ]* 1.7 Write unit tests for PlansStep social proof
    - Test PH badge renders 5 stars and "5.0"
    - Test "+1.800 currículos gerados" renders
    - Test marquee contains duplicated platform list
    - Test auto-rotation after 6s (fake timers)
    - Test manual dot click shows correct testimonial
    - Test loading state shows spinner + "Otimizando..."
    - _Requirements: 2.1, 2.2, 3.1, 1.3, 1.4, 4.4_

- [ ] 2. Checkpoint - Ensure PlansStep builds and tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 3. ResumeStep real PDF preview
  - [ ] 3.1 Implement real PDF/image/DOCX preview in ResumeStep collapsible area
    - Import `PdfPagePreview` from `@/components/canvas/PdfPagePreview`
    - Store raw `File` object in local state (`fileObject`) alongside existing base64 store logic
    - When `fileMimeType === 'application/pdf'` and no error: render `PdfPagePreview` with `file={fileObject}` and `onError` callback, max-width 280px
    - When `fileMimeType` starts with `image/`: render `<img>` with `URL.createObjectURL`, max-width 280px, preserve aspect ratio
    - When DOCX: render FileText icon + "Documento Word" + "Pronto para processamento"
    - On PdfPagePreview error: fall back to FileText icon + "Documento PDF" + "Pronto para processamento"
    - Show loading indicator while PdfPagePreview renders (up to 10s timeout)
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 11.1_

  - [ ]* 3.2 Write unit tests for ResumeStep preview
    - Test PDF upload renders PdfPagePreview
    - Test image upload renders img element
    - Test DOCX upload shows FileText fallback
    - Test PdfPagePreview error triggers fallback
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [ ] 4. ConclusionStep generation UX enhancements
  - [ ] 4.1 Implement elapsed timer with delay detection
    - Add `elapsedSeconds` state and `timerRef` for interval
    - Start timer (from 0) when `generationStatus` transitions to "queued", "processing", or "idle"
    - Show delay warning when elapsed > 50s; show standard message when ≤ 50s
    - Stop timer when status transitions to "completed", "failed", or "timeout"
    - Clear interval on unmount
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5_

  - [ ] 4.2 Add Framer Motion animations to ConclusionStep
    - Import `motion` from `framer-motion` and `GeneratingSteps` from `@/components/canvas/GeneratingSteps`
    - Replace CSS spinner with `motion.div` rotating 360° every 1.5s infinitely
    - Animate step labels: fade (opacity 0→1) + vertical slide (8px), 300ms
    - Animate checkmark with spring transition ≤ 500ms
    - Stagger entry animation: delay = index × 100ms
    - Animate progress bar width with easeOut 400ms
    - Only use `transform` and `opacity` properties (no layout shift)
    - Pass `elapsedSeconds` prop to GeneratingSteps
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 11.2_

  - [ ] 4.3 Add contextual tips card with distinct icons
    - Import Clock3, PencilLine, Lightbulb from lucide-react (16×16, text-brand)
    - Render 3 tip entries with separators when generating
    - Hide tips card when generation ends (completed/failed/timeout)
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5_

  - [ ]* 4.4 Write property tests for ConclusionStep
    - **Property 4: Staggered animation delay** — generate indices 0–10, verify delay = i × 100ms
    - **Validates: Requirements 6.4**
    - **Property 5: Elapsed timer message threshold** — generate integers 0–300, verify delay message when > 50, standard when ≤ 50
    - **Validates: Requirements 7.2, 7.3**

  - [ ]* 4.5 Write unit tests for ConclusionStep
    - Test timer starts on generating status
    - Test timer stops on completed/failed/timeout
    - Test timer cleanup on unmount
    - Test tips card shows 3 entries with correct icons
    - Test tips hidden when generation ends
    - _Requirements: 7.1, 7.4, 7.5, 8.1–8.5_

- [ ] 5. Checkpoint - Ensure ConclusionStep and ResumeStep build and tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Checkout tracking states in PlansStep
  - [ ] 6.1 Implement checkout tracking state machine in PlansStep
    - Add `checkoutState` (CheckoutTrackingState) and `checkoutError` local state
    - "creating" state: spinner + "Preparando pagamento..."
    - "waiting" state: message indicating waiting for payment confirmation
    - "popup_blocked" state: instruction to allow popups + retry button
    - "processing" state: spinner + "Confirmando pagamento..."
    - "error" state: error message from billing + retry button (re-initiates full flow)
    - "expired" state: session expired message + reset button (returns to idle)
    - On payment approved + order ready: navigate to `/pedido/{orderId}`
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7_

  - [ ]* 6.2 Write unit tests for checkout tracking states
    - Test each state renders correct UI (creating, waiting, popup_blocked, processing, error, expired)
    - Test retry button re-initiates checkout flow
    - Test reset button returns to idle state
    - _Requirements: 9.1–9.7_

- [ ] 7. Integration verification and styling compliance
  - [ ] 7.1 Verify component reuse constraints and styling compliance
    - Confirm no duplicate PdfPagePreview/GeneratingSteps definitions in Kit Candidatura directory
    - Confirm all colors use Tailwind tokens (no hardcoded hex/rgb/hsl/named colors)
    - Confirm all icons from lucide-react (no inline SVGs used as icons)
    - Confirm no new npm dependencies added to package.json
    - Confirm no TypeScript `any` usage in new/modified code
    - Confirm existing Zustand store, StepNavigation footer, and step order preserved
    - Run `npm run build` to verify zero TypeScript errors
    - Run `npm run test` to verify all existing tests pass
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 12.1, 12.2, 12.3, 12.4_

- [ ] 8. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- All code must use TypeScript with zero `any` types
- Priority order matches conversion impact: PlansStep social proof → ResumeStep → ConclusionStep → Checkout tracking
- No new npm dependencies are allowed — only existing packages (framer-motion, lucide-react, etc.)
- Run tests with: `npm run test` in `apps/front`
- Run build with: `npm run build` in `apps/front`

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["1.4", "1.5", "3.1"] },
    { "id": 2, "tasks": ["1.6", "1.7", "3.2", "4.1"] },
    { "id": 3, "tasks": ["4.2", "4.3"] },
    { "id": 4, "tasks": ["4.4", "4.5", "6.1"] },
    { "id": 5, "tasks": ["6.2", "7.1"] }
  ]
}
```
