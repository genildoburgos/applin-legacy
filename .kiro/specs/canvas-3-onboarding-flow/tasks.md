# Implementation Plan: Canvas 3.0 Onboarding Flow

## Overview

Implementação do Canvas 3.0 — fluxo de onboarding mobile-first e linear para geração de currículo ATS. O plano evolui a arquitetura existente (useCanvasWizard, canvasRecovery, useCheckoutTracker) e cria novos componentes de step seguindo a sequência: welcome → email → situation → experience → profession → job → resume → submitted → [análise opcional] → plans → checkout_tracking.

## Tasks

- [ ] 1. Set up domain layer and Canvas 3.0 step types
  - [ ] 1.1 Create `features/canvas/domain/canvas.steps.ts` with `Canvas3Step` type, `CANVAS3_STEPS_ORDER`, `ANALYSIS_BRANCH`, and `PROGRESS_BAR_STEPS` constants
    - Define the union type for all 13 step identifiers
    - Export the linear step order array and the analysis branch array
    - Export the progress bar steps subset (email through resume)
    - _Requirements: 23.1, 21.3_

  - [ ] 1.2 Create `features/canvas/domain/canvas.types.ts` with `Canvas3FormDraft` interface and related types
    - Define `Canvas3FormDraft` with fields: email, situation, experienceType, profession, jobDescription, canvasStep, extractionId, extractionToken, savedAt
    - Define `CanvasSituation` union type with 5 options
    - Define `CanvasExperienceType` union type with 5 options
    - _Requirements: 16.3, 3.2, 4.2_

  - [ ] 1.3 Create `features/canvas/domain/canvas.constants.ts` with file upload limits, allowed MIME types, and localStorage keys
    - Define max file size, allowed extensions (`.pdf`, `.doc`, `.docx`, `.jpg`, `.png`)
    - Define localStorage keys: `applin-canvas3-draft`, `applin-canvas3-welcome-seen`, `applin_pending_order_id`
    - _Requirements: 7.2, 7.5, 7.6, 16.1_

  - [ ] 1.4 Create `features/canvas/domain/canvas.schemas.ts` with step validation logic
    - Implement `STEP_VALIDATION` record mapping each `Canvas3Step` to a validation function
    - Email validation (format check), situation/experience selection required, profession non-empty, file upload check via IndexedDB
    - _Requirements: 2.4, 2.5, 3.4, 4.4, 5.5, 23.4_

- [ ] 2. Implement Canvas Wizard state machine
  - [ ] 2.1 Evolve `features/canvas/wizard/useCanvasWizard.ts` to support Canvas 3.0 step sequence and conditional branching
    - Implement `UseCanvas3WizardResult` interface with step, setStep, goNext, goBack, goToPlans, goToAnalysis
    - Linear navigation through `CANVAS3_STEPS_ORDER` with conditional insertion of `ANALYSIS_BRANCH`
    - Expose `isProgressBarVisible` and `progressBarStep` (1-6) computed from current step
    - _Requirements: 23.1, 23.2, 23.3, 23.4, 23.5, 23.6_

  - [ ] 2.2 Evolve `features/canvas/wizard/canvas-validation.ts` to integrate with new step validation schemas
    - Wire `STEP_VALIDATION` to the wizard's `goNext` guard
    - Ensure `goNext` is blocked when current step validation returns false
    - _Requirements: 23.4_

  - [ ]* 2.3 Write unit tests for useCanvasWizard state machine transitions
    - Test linear navigation forward/backward
    - Test conditional branch entry (submitted → analysis_processing) and exit (data_review → plans)
    - Test validation gate prevents advancing from invalid steps
    - Test progress bar step calculation
    - _Requirements: 23.1, 23.2, 23.3, 23.4_

- [ ] 3. Implement session persistence and recovery
  - [ ] 3.1 Evolve `features/canvas/session/` to support Canvas 3.0 draft structure
    - Update `saveCanvasFormDraft` and `loadCanvasFormDraft` to use `Canvas3FormDraft` type and new localStorage key
    - Implement draft validation on load (clear corrupted data, fallback to email step)
    - _Requirements: 16.1, 16.3, 17.1, 17.5_

  - [ ] 3.2 Implement session recovery logic in `canvasRecovery` for Canvas 3.0
    - On page load: check First_Access_Flag → if absent, show welcome; if present, load draft and resume at persisted step
    - Restore uploaded file reference from IndexedDB via `loadDraftFile`
    - Resume pending order polling if `PENDING_ORDER_KEY` found
    - _Requirements: 1.4, 17.1, 17.2, 17.3, 17.4_

  - [ ]* 3.3 Write unit tests for session persistence and recovery
    - Test save/load round-trip with valid draft
    - Test corrupted draft handling (clear and reset)
    - Test welcome flag detection
    - _Requirements: 16.1, 17.1, 17.5_

- [ ] 4. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement Canvas Shell and Progress Bar
  - [ ] 5.1 Create `features/canvas/shell/CanvasShell.tsx` as the layout wrapper for Canvas 3.0
    - Mobile-first layout with max-width centered positioning
    - Conditionally render ProgressBar based on current step
    - Render the active step component based on wizard state
    - _Requirements: 20.1, 20.3, 20.5_

  - [ ] 5.2 Create `features/canvas/shell/ProgressBar.tsx` component
    - Display "Etapa X de 6" text with visual segmented progress indicator
    - Include "Voltar" back navigation control
    - Visible only on steps 1-6 (email through resume)
    - Minimum 44x44px touch target for back button
    - _Requirements: 21.1, 21.2, 21.3, 21.4, 20.2_

  - [ ] 5.3 Create `features/canvas/shell/BackButton.tsx` component
    - Back arrow button with accessible label "Voltar"
    - Calls wizard `goBack` without losing entered data
    - _Requirements: 21.4, 23.5_

- [ ] 6. Implement Welcome Carousel
  - [ ] 6.1 Create `features/canvas/onboarding/WelcomeCarousel.tsx` component
    - Render 5 slides with manual swipe navigation using Framer Motion drag gestures
    - Dot indicators reflecting current slide position
    - No auto-advance between slides
    - Fixed CTA "Começar meu currículo" visible from first slide
    - On CTA click: set First_Access_Flag in localStorage, call `onStart` callback
    - Keyboard navigation with arrow keys
    - ARIA live region announcing slide transitions for screen readers
    - _Requirements: 1.1, 1.2, 1.3, 1.5, 1.6, 1.7, 22.5_

  - [ ]* 6.2 Write unit tests for WelcomeCarousel
    - Test CTA sets First_Access_Flag and triggers onStart
    - Test keyboard navigation changes slides
    - Test no auto-advance behavior
    - _Requirements: 1.2, 1.3, 1.5_

- [ ] 7. Implement data collection steps (Email, Situation, Experience, Profession, Job)
  - [ ] 7.1 Create `features/canvas/onboarding/EmailStep.tsx` component
    - Heading "Para qual e-mail devemos enviar?" with subtext
    - Email text input with placeholder "seu@email.com"
    - Reassurance text below input
    - CTA "CONTINUAR" disabled until valid email format
    - Inline error "Confira o formato do e-mail." on invalid submit attempt
    - On continue: persist email in draft, call `onContinue`
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8_

  - [ ] 7.2 Create `features/canvas/onboarding/SituationStep.tsx` component
    - Heading "Qual é a sua situação hoje?" with 5 single-selection cards with icons
    - Visual highlight on selected card
    - CTA "CONTINUAR" disabled until selection made
    - On continue: persist situation in draft, call `onContinue`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_

  - [ ] 7.3 Create `features/canvas/onboarding/ExperienceStep.tsx` component
    - Heading "Que tipo de experiência profissional você já teve?" with 5 single-selection cards with icons
    - Visual highlight on selected card
    - CTA "CONTINUAR" disabled until selection made
    - On continue: persist experienceType in draft, call `onContinue`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [ ] 7.4 Create `features/canvas/onboarding/ProfessionStep.tsx` component
    - Heading "Que trabalho você quer conseguir?" with subtext
    - Search input with autocomplete from PROFESSION_GUIDANCE list
    - Default suggestion chips: "Serviços gerais", "Vendedor(a)", etc.
    - CTA "CONTINUAR" disabled until profession value set
    - On continue: persist profession in draft, call `onContinue`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [ ] 7.5 Create `features/canvas/onboarding/JobStep.tsx` component
    - Heading "Agora, adicione a vaga desejada" with subtext
    - Large textarea for job description
    - Helper text about how the job description helps
    - Secondary text link "pular esta etapa" following CTA_Hierarchy
    - CTA "CONTINUAR" for submission with content
    - On skip: advance without storing job description
    - On continue: persist jobDescription in draft, call `onContinue`
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 19.1, 19.2, 19.4_

  - [ ]* 7.6 Write unit tests for data collection steps
    - Test EmailStep validation (enable/disable CTA, error display)
    - Test SituationStep and ExperienceStep card selection and CTA state
    - Test ProfessionStep autocomplete filtering and chip selection
    - Test JobStep skip action vs continue with content
    - _Requirements: 2.4, 2.5, 2.6, 3.4, 4.4, 5.5, 6.5, 6.6_

- [ ] 8. Implement Resume Upload Step
  - [ ] 8.1 Create `features/canvas/onboarding/ResumeUploadStep.tsx` component
    - Heading "Comece enviando seu currículo atual" with subtext
    - Upload area accepting .pdf, .doc, .docx, .jpg, .png
    - Helper text "Seu currículo é usado para preparar sua análise e seus materiais."
    - Display file name on valid selection, enable "Enviar currículo" CTA
    - Error "Esse arquivo não pôde ser lido." for unsupported format
    - Error "Esse arquivo é maior que o permitido." for oversized files
    - On submit: persist file to IndexedDB via `saveDraftFile`, advance to submitted
    - No "from scratch" alternative — upload is mandatory
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 18.1, 18.2_

  - [ ]* 8.2 Write unit tests for ResumeUploadStep
    - Test valid file selection enables CTA
    - Test invalid format shows error message
    - Test oversized file shows error message
    - _Requirements: 7.4, 7.5, 7.6_

- [ ] 9. Implement Submitted Decision Point
  - [ ] 9.1 Create `features/canvas/onboarding/SubmittedDecisionPoint.tsx` component
    - Display preview of submitted document (file name, type, thumbnail if available)
    - Primary CTA "Ver planos" following CTA_Hierarchy
    - Secondary text link "Analisar meu currículo antes" below primary CTA
    - On "Ver planos": call `onViewPlans` → wizard advances to plans
    - On "Analisar meu currículo antes": call `onAnalyzeFirst` → initiate extraction and advance to analysis_processing
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 19.1, 19.2, 19.3, 19.4_

- [ ] 10. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 11. Implement Analysis Flow (Labor Illusion, Report, Data Review)
  - [ ] 11.1 Create `features/canvas/analysis/LaborIllusion.tsx` component
    - Heading "Analisando com IA" with subtext
    - Animated step indicators: "Processando seu currículo", "Identificando experiências", "Organizando competências", "Preparando recomendações"
    - Conditionally show job-comparison step if jobDescription was provided
    - Disabled CTA "Analisando..." while extraction in progress
    - On extraction failure: show "Não conseguimos organizar tudo." with "Tentar novamente" and "Completar dados manualmente"
    - On extraction success: auto-advance to analysis_report
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.5, 9.6, 9.7, 18.3_

  - [ ] 11.2 Create `features/canvas/analysis/AnalysisReport.tsx` component
    - Heading "Currículo analisado ✓" with personalized contextual message
    - Numeric score derived from extractionConfidence
    - Disclaimer about score meaning
    - Green card "Destaques encontrados" with insights from Extraction_Agent
    - Red card "Podemos melhorar" with alerts from Extraction_Agent
    - Primary CTA "Ver planos" following CTA_Hierarchy
    - Secondary text link "Revisar dados do currículo"
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7, 10.8, 10.9_

  - [ ] 11.3 Create `features/canvas/analysis/DataReviewForm.tsx` component
    - Editable fields: full name, city/state, phone, LinkedIn (optional)
    - Editable list of experiences (role, company, period, description) with add/edit/remove
    - Editable list of education entries (course, institution, period) with add/edit/remove
    - Editable skills as tags with add/remove
    - Pre-populate from ExtractedCvData returned by Extraction_Agent
    - CTA "CONTINUAR" persists reviewed data and advances to plans
    - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 11.6_

  - [ ]* 11.4 Write unit tests for Analysis Flow components
    - Test LaborIllusion displays job-specific steps when jobDescription present
    - Test LaborIllusion shows error UI on extraction failure
    - Test AnalysisReport renders score, insights, and alerts correctly
    - Test DataReviewForm pre-populates and allows editing
    - _Requirements: 9.3, 9.4, 9.6, 10.2, 10.4, 10.5, 11.5_

- [ ] 12. Implement Plans Step
  - [ ] 12.1 Create `features/canvas/plans/PlanCard.tsx` component
    - Display plan name, price (from env/config constants), deliverables list
    - Visual "RECOMENDADO" badge for tier 2 (Candidatura para a Vaga)
    - Selected state highlighting
    - Touch-friendly minimum 44x44px targets
    - _Requirements: 12.2, 12.3, 20.2_

  - [ ] 12.2 Create `features/canvas/plans/PlansStep.tsx` component
    - Heading "Tudo pronto. Como você quer receber seu currículo?" with subtext
    - Three plan cards in ascending order: "Currículo Pro", "Candidatura para a Vaga" (RECOMENDADO), "Candidatura + Entrevista"
    - Trust signals: "Pagamento único", "Sem assinatura", "Garantia de 7 dias"
    - "Seu Kit Applin" trust banner with deliverables checklist
    - Dynamic CTA "DESBLOQUEAR CURRÍCULO COMPLETO - R$ [Preço]" updating on plan selection
    - On CTA: create checkout via `billingService.createPublicCheckout()` using email from draft
    - Additional benefit timeline sections on scroll: "AGORA", "PARA ESTA VAGA", "DEPOIS DA COMPRA"
    - Full-screen step (not modal), no email capture field
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5, 12.6, 12.7, 12.8, 12.9, 12.10_

  - [ ]* 12.3 Write unit tests for PlansStep
    - Test plan cards render with correct prices from config
    - Test CTA updates price on plan selection
    - Test no email field is rendered
    - _Requirements: 12.3, 12.6, 12.8_

- [ ] 13. Implement Checkout Tracking and Payment States
  - [ ] 13.1 Evolve `useCheckoutTracker` to accept email directly and support Canvas 3.0 return URL
    - Remove dependency on resume state for email — accept email param directly
    - Update return URL logic (no `/canvas/resultado` path)
    - Maintain existing adaptive polling, visibility-aware behavior, and states
    - _Requirements: 13.1, 13.5, 14.6_

  - [ ] 13.2 Create `features/canvas/checkout/CheckoutTracking.tsx` component
    - Display "Finalize o pagamento na aba do Mercado Pago" with subtext about auto-update
    - Actions: "Abrir checkout novamente", "Escolher outro plano", "Preciso de ajuda"
    - Pop-up blocked state: "O checkout foi bloqueado." with "Permitir nova aba e abrir novamente"
    - Waiting state: "Aguardando pagamento..." with polling indicator
    - Processing state: "Estamos aguardando a confirmação." with refresh/help options
    - Error state: "O pagamento não foi aprovado." with "Tentar outra forma."
    - Expired state: "A sessão de pagamento expirou." with re-select plan action
    - On completed: redirect to `/pedido/[orderId]`
    - _Requirements: 13.1, 13.2, 13.3, 13.4, 14.1, 14.2, 14.3, 14.4, 14.5_

  - [ ] 13.3 Create `features/canvas/checkout/PostPaymentGeneration.tsx` component
    - "Pagamento aprovado!" confirmation message
    - Generation progress indicators: "Pagamento aprovado" (done), "Gerando materiais", "Validando e salvando", "Enviando acesso por e-mail"
    - CTA "IR PARA ÁREA DE ACESSO" on completion
    - Partial failure handling: "Parte do kit já está pronta." with access action
    - Clear all session data (localStorage + IndexedDB) on successful completion
    - _Requirements: 15.1, 15.2, 15.3, 15.4, 15.5, 17.6_

  - [ ]* 13.4 Write unit tests for CheckoutTracking and PostPaymentGeneration
    - Test popup blocked state rendering
    - Test payment status transitions (waiting → processing → completed)
    - Test expired/error state actions
    - Test post-payment progress indicators
    - _Requirements: 13.4, 14.1, 14.3, 14.4, 14.5, 15.2_

- [ ] 14. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 15. Wire all components into the Canvas page and apply accessibility + responsive patterns
  - [ ] 15.1 Integrate all step components into `CanvasShell.tsx` with wizard-driven rendering
    - Map each `Canvas3Step` to its corresponding component
    - Pass draft state and wizard callbacks to each step
    - Implement step transition animations with Framer Motion
    - _Requirements: 23.6, 20.3_

  - [ ] 15.2 Apply CTA Hierarchy pattern across all steps
    - Ensure primary actions are solid full-width high-contrast buttons
    - Ensure secondary actions are discrete text links below primary
    - Never two equal-weight buttons side-by-side
    - Vertical separation: primary above, secondary below
    - _Requirements: 19.1, 19.2, 19.3, 19.4_

  - [ ] 15.3 Apply accessibility requirements across all Canvas components
    - Implement full keyboard navigation (Tab, Shift+Tab, Enter, Space)
    - Add visible focus indicators on all focusable elements
    - Add ARIA live regions for step transitions and dynamic content
    - Associate all inputs with labels or aria-label
    - Maintain logical reading order and heading hierarchy
    - _Requirements: 22.1, 22.2, 22.3, 22.4, 22.5, 22.6_

  - [ ] 15.4 Apply mobile-first responsive styling
    - Max content width with centered positioning on larger screens
    - Minimum 44x44px touch targets on all interactive elements
    - Primary CTA positioned at bottom of viewport on short-content steps
    - Reference frame of 554px width with graceful scaling
    - _Requirements: 20.1, 20.2, 20.4, 20.5_

  - [ ] 15.5 Implement error states and recovery patterns across the flow
    - Ensure all error messages include clear recovery instruction
    - Session expired (401/403): "Sua sessão terminou." with "Retomar" / "Começar novamente"
    - Checkout creation failure: "Não conseguimos preparar o pagamento." with "Tentar novamente"
    - Email delivery failure: "Não conseguimos enviar o e-mail." with "Conferir endereço" / "Solicitar novo envio"
    - No error should dead-end the user — always provide a path forward
    - _Requirements: 18.4, 18.5, 18.6, 18.7_

  - [ ]* 15.6 Write integration tests for the full Canvas 3.0 flow
    - Test happy path: welcome → email → ... → resume → submitted → plans → checkout
    - Test analysis branch: submitted → analysis → report → data review → plans
    - Test session recovery on page reload
    - Test error recovery paths
    - _Requirements: 23.1, 17.2, 18.7_

- [ ] 16. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

### Mandatory visual preflight and acceptance gate

- Antes da tarefa 1, registrar quais componentes atuais compõem o Canvas visual: `CanvasFlow`, header/logo, barra de progresso, CTA fixo, `CanvasProfileQuestions`, `GuidedHeroForm`, `CanvasPreGenerationOffer` e checkout tracking.
- Antes de criar qualquer componente, verificar se um componente existente pode ser evoluído. Não criar `Canvas3Flow` ou equivalente para substituir a rota `/canvas`.
- Após cada onda visual, comparar as telas com os prints de baixa fidelidade anexados pelo usuário em viewport mobile de referência 554px × 846px.
- A implementação não pode ser considerada concluída se perder logo, barra, CTA fixo, assets de `public/images/canva`, checkout existente ou se criar uma tela visual extra para o estado `submitted`.
- A revisão final deve incluir uma matriz tela a tela: tela do print, componente implementado, asset usado, copy conferida e divergência visual restante.

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- The design has no Correctness Properties, so no property-based test tasks are included
- Unit tests and integration tests validate specific examples and edge cases
- All text content is in PT-BR as per product requirements
- Prices must come from environment/config constants (`@/lib/billing`), never hardcoded
- Icons from `lucide-react`, UI primitives from shadcn/ui
- Existing infrastructure (IndexedDB, localStorage, useCheckoutTracker, ExtractionAgentService) is evolved, not rewritten

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["1.4", "2.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "3.1"] },
    { "id": 3, "tasks": ["3.2", "3.3", "5.1"] },
    { "id": 4, "tasks": ["5.2", "5.3", "6.1"] },
    { "id": 5, "tasks": ["6.2", "7.1", "7.2", "7.3"] },
    { "id": 6, "tasks": ["7.4", "7.5", "8.1"] },
    { "id": 7, "tasks": ["7.6", "8.2", "9.1"] },
    { "id": 8, "tasks": ["11.1", "11.2", "12.1"] },
    { "id": 9, "tasks": ["11.3", "12.2", "13.1"] },
    { "id": 10, "tasks": ["11.4", "12.3", "13.2"] },
    { "id": 11, "tasks": ["13.3", "13.4"] },
    { "id": 12, "tasks": ["15.1", "15.2"] },
    { "id": 13, "tasks": ["15.3", "15.4", "15.5"] },
    { "id": 14, "tasks": ["15.6"] }
  ]
}
```
