# Design Document: Kit Candidatura Flow

## Overview

The Kit Candidatura Flow is a standalone guided wizard that lives at `/kitCandidatura` in the Applin frontend. It provides a step-by-step modal experience for users to create their Candidacy Kit (optimized resume + job-application materials). The wizard follows the same structural pattern as the "Troca de Titularidade" flow from site_omnilink — a start section on the page plus a multi-step modal — but uses Applin's yellow branding, Canvas API services, and canvas-domain question steps.

### Key Design Decisions

1. **Zustand store for flow state** — Following the existing `curriculosFlowStore` pattern, a dedicated Zustand store manages the wizard FSM, step data, and persistence. This keeps component logic minimal and state testable in isolation.
2. **localStorage (not sessionStorage)** — Unlike the troca-titularidade flow (which uses sessionStorage), the Kit Candidatura uses localStorage with a 7-day TTL to allow cross-session resume.
3. **Reuse existing Canvas API services** — `preparePublicDraft` and `generatePublicResume` from `resume-generation.service.ts` handle draft creation, finalization, and recovery polling. No new API endpoints are required.
4. **Feature-scoped module** — All code lives under `apps/front/src/features/kit-candidatura/` to keep the feature self-contained and aligned with the existing `features/` convention.
5. **shadcn/ui Dialog + Drawer** — The modal uses shadcn's `Dialog` on desktop (≥640px) and `Drawer` (bottom sheet) on mobile (<640px), respecting the project's convention of using Radix-based primitives.

---

## Architecture

```mermaid
graph TD
    A["Page: /kitCandidatura"] --> B["KitCandidaturaStartSection"]
    B -->|"email válido"| C["KitCandidaturaModal"]
    C --> D["StepProgress"]
    C --> E["Step Router"]
    
    E --> E1["EmailStep"]
    E --> E2["SituationStep"]
    E --> E3["ExperienceStep"]
    E --> E4["JobStep"]
    E --> E5["ResumeStep"]
    E --> E6["PlansStep"]
    E --> E7["ConclusionStep"]
    
    C --> F["useKitCandidaturaStore (Zustand)"]
    F --> G["draftStorage (localStorage)"]
    
    E6 -->|"payment"| H["CheckoutSheet (MP/Stripe)"]
    E6 -->|"preparePublicDraft"| I["Canvas API Services"]
    E7 -->|"finalize + poll"| I
    
    C -->|"trackEvent"| J["Analytics (GA4 + PostHog)"]
```

### Data Flow

1. User enters email on `KitCandidaturaStartSection` → validates → opens modal.
2. Each step renders from the Zustand store and writes back via actions.
3. On step completion, the store persists the full draft to localStorage.
4. At the Plans step, the flow calls `preparePublicDraft` to create a server-side draft with an idempotency key.
5. After payment confirmation, the Conclusion step calls finalize and polls recovery.
6. Analytics events fire on step view, back navigation, draft creation, and completion.

---

## Components and Interfaces

### Page & Route

| File | Responsibility |
|------|---------------|
| `app/(pt)/kitCandidatura/page.tsx` | Next.js page with metadata, renders `KitCandidaturaStartSection` |

### Feature Module (`features/kit-candidatura/`)

```
features/kit-candidatura/
├── domain/
│   ├── kit-candidatura.types.ts       # Draft type, step enum, form field types
│   └── kit-candidatura.steps.ts       # Step metadata (label, order, totalSteps)
├── store/
│   └── useKitCandidaturaStore.ts      # Zustand store (FSM, data, actions)
├── storage/
│   └── draftStorage.ts                # localStorage read/write/clear with TTL
├── hooks/
│   ├── useKitCandidaturaFlow.ts       # Orchestration hook (modal open/close, confirmation)
│   └── useKitCandidaturaAnalytics.ts  # Analytics hook (step viewed, back clicked, completed)
├── components/
│   ├── KitCandidaturaStartSection.tsx  # Entry point with email form
│   ├── KitCandidaturaModal.tsx         # Modal shell (Dialog/Drawer responsive switch)
│   ├── KitCandidaturaStepProgress.tsx  # Progress bar + step labels
│   ├── steps/
│   │   ├── EmailStep.tsx
│   │   ├── SituationStep.tsx
│   │   ├── ExperienceStep.tsx
│   │   ├── JobStep.tsx
│   │   ├── ResumeStep.tsx
│   │   ├── PlansStep.tsx
│   │   └── ConclusionStep.tsx
│   └── shared/
│       ├── StepNavigation.tsx          # Continue/Back footer buttons
│       └── CloseConfirmation.tsx       # Unsaved changes confirmation prompt
└── lib/
    ├── validation.ts                   # Email, job description, file validators
    └── constants.ts                    # Storage key, max file size, polling config
```

### Key Interfaces

```typescript
// domain/kit-candidatura.types.ts

export type KitCandidaturaStep =
  | 'email'
  | 'situation'
  | 'experience'
  | 'job'
  | 'resume'
  | 'plans'
  | 'conclusion';

export type KitCandidaturaSituation = 
  | 'working_change' | 'unemployed' | 'returning' | 'first_job' | 'career_change';

export type KitCandidaturaExperience = 
  | 'formal' | 'self_employed' | 'odd_jobs' | 'mixed' | 'new_area';

export interface KitCandidaturaDraft {
  email: string;
  situation: KitCandidaturaSituation | null;
  experienceType: KitCandidaturaExperience | null;
  jobDescription: string;
  resumeMode: 'file' | 'text' | null;
  resumeRawText: string;
  resumeFileBase64: string | null;
  resumeFileName: string | null;
  resumeFileMimeType: string | null;
  currentStep: KitCandidaturaStep;
  draftId: string | null;
  publicEditToken: string | null;
  createIdempotencyKey: string;
  finalizeIdempotencyKey: string;
  pendingOrderId: string | null;
  createdAt: string;   // ISO timestamp
  updatedAt: string;   // ISO timestamp
}

export interface KitCandidaturaStepMeta {
  step: KitCandidaturaStep;
  index: number;        // 1-based
  totalSteps: number;   // 7
  label: string;
  title: string;
}
```

```typescript
// store/useKitCandidaturaStore.ts (interface)

interface KitCandidaturaStoreState {
  // Flow state
  isModalOpen: boolean;
  draft: KitCandidaturaDraft;
  generationStatus: 'idle' | 'queued' | 'processing' | 'completed' | 'failed' | 'timeout';
  error: string | null;
  isHydrated: boolean;

  // Actions
  openModal: (email: string) => void;
  closeModal: () => void;
  setStep: (step: KitCandidaturaStep) => void;
  goNext: () => void;
  goBack: () => void;
  updateDraft: (partial: Partial<KitCandidaturaDraft>) => void;
  setGenerationStatus: (status: KitCandidaturaStoreState['generationStatus']) => void;
  setError: (message: string | null) => void;
  hydrateFromStorage: () => void;
  persistDraft: () => void;
  clearDraft: () => void;
  resetFlow: () => void;
}
```

### Step Metadata

```typescript
// domain/kit-candidatura.steps.ts

export const KIT_CANDIDATURA_STEPS: KitCandidaturaStepMeta[] = [
  { step: 'email',      index: 1, totalSteps: 7, label: 'E-mail',       title: 'Confirme seu e-mail' },
  { step: 'situation',  index: 2, totalSteps: 7, label: 'Situação',     title: 'Qual sua situação profissional?' },
  { step: 'experience', index: 3, totalSteps: 7, label: 'Experiência',  title: 'Tipo de experiência' },
  { step: 'job',        index: 4, totalSteps: 7, label: 'Vaga',         title: 'Descrição da vaga' },
  { step: 'resume',     index: 5, totalSteps: 7, label: 'Currículo',    title: 'Envie seu currículo' },
  { step: 'plans',      index: 6, totalSteps: 7, label: 'Plano',        title: 'Escolha seu plano' },
  { step: 'conclusion', index: 7, totalSteps: 7, label: 'Conclusão',    title: 'Kit em processamento' },
];

export const KIT_STEPS_ORDER: KitCandidaturaStep[] = [
  'email', 'situation', 'experience', 'job', 'resume', 'plans', 'conclusion',
];
```

---

## Data Models

### localStorage Draft Schema

**Key:** `applin-kit-candidatura-draft`

```typescript
interface PersistedKitCandidaturaDraft {
  version: 1;
  data: KitCandidaturaDraft;
  savedAt: number;    // Date.now()
  expiresAt: number;  // savedAt + 7 days in ms
}
```

**TTL policy:** On page load, if `Date.now() > expiresAt`, the draft is cleared automatically.

### API Request Payloads (reusing Canvas API)

**Draft Creation** (`POST /resumes/public/drafts`):
```typescript
{
  idempotencyKey: string;           // 32-char hex UUID
  email: string;
  rawText?: string;                 // if text mode
  fileBase64?: string | null;       // if file mode
  fileMimeType?: string | null;
  jobDescription: string;
  targetLanguage: 'pt';
  selectedTemplate: 'harvard';
  situation: KitCandidaturaSituation;
  experienceType: KitCandidaturaExperience;
  consentGiven: true;
  attribution?: string;             // JSON-serialized attribution snapshot
}
```

**Finalization** (`POST /resumes/public/{id}/finalize`):
```typescript
{
  idempotencyKey: string;
  intent: 'APPLICATION_KIT' | PlanId;
}
```

**Recovery Polling** (`GET /resumes/public/{id}/recovery`):
- Header: `x-resume-edit-token: {publicEditToken}`
- Response includes `generationStatus: 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED'`

### Analytics Events

| Event | Payload |
|-------|---------|
| `kit_candidatura_step_viewed` | `{ step, sessionId, pagePath }` |
| `kit_candidatura_step_back_clicked` | `{ step }` |
| `kit_candidatura_draft_created` | `{ draftId, resumeId }` |
| `kit_candidatura_completed` | `{ draftId, resumeId }` |

---


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Email validation correctness

*For any* string, the email validation function SHALL return `true` if and only if the string contains exactly one `@` symbol, at least one character before the `@`, and the domain portion (after `@`) contains at least one `.` character; otherwise it SHALL return `false`.

**Validates: Requirements 2.2, 5.3**

### Property 2: Draft persistence round-trip

*For any* valid `KitCandidaturaDraft` object, serializing it to localStorage and then deserializing it SHALL produce an object deeply equal to the original, with all required fields (`email`, `situation`, `experienceType`, `jobDescription`, `resumeMode`, `resumeRawText`, `currentStep`, `draftId`, `createdAt`, `updatedAt`) present and unchanged.

**Validates: Requirements 2.6, 6.4, 7.4, 8.3, 9.7, 12.4**

### Property 3: Step progress computation

*For any* step index `current` (1 ≤ current ≤ total) and total step count, the progress bar width SHALL equal `Math.round((current / total) * 100)` percent, and the formatted label SHALL match the pattern `"Etapa {current} de {total} — {label}"` where label is truncated to at most 40 characters.

**Validates: Requirements 4.1, 4.2**

### Property 4: Single-select option group mutual exclusivity

*For any* sequence of selections within a single-select option group (situation options or experience options), the resulting state SHALL have exactly one option selected — the last one chosen — with all previously selected options deselected.

**Validates: Requirements 6.1, 7.1**

### Property 5: Text length bounded validation

*For any* string input and given bounds `[min, max]`, the validation function SHALL return `true` if and only if the trimmed string length is ≥ `min` and ≤ `max`; it SHALL return `false` otherwise. Applied to job description with bounds [50, 10000] and resume text with bounds [100, 50000].

**Validates: Requirements 8.2, 9.3**

### Property 6: File upload validation

*For any* file with a given MIME type and size in bytes, the file validation function SHALL return `true` if and only if the MIME type is `application/pdf` or `application/vnd.openxmlformats-officedocument.wordprocessingml.document` AND the file size is ≤ 5,242,880 bytes (5 MB); it SHALL return `false` otherwise.

**Validates: Requirements 9.2, 9.9, 9.10**

### Property 7: Resume input mode mutual exclusivity

*For any* sequence of input mode switches between file upload and text paste, switching to one mode SHALL clear all content from the other mode, resulting in exactly one mode having content at any given time.

**Validates: Requirements 9.1**

### Property 8: Polling termination at maximum duration

*For any* sequence of non-terminal poll responses (status ≠ COMPLETED and status ≠ FAILED), the poller SHALL continue requesting at 1-second intervals and SHALL stop after a maximum of 120 polls (120 seconds), transitioning to a timeout state.

**Validates: Requirements 11.6, 11.8, 13.3**

### Property 9: Draft TTL expiry validation

*For any* pair of timestamps `(savedAt, now)`, the draft resume prompt SHALL display if and only if the draft has a non-empty `draftId` AND `(now - savedAt)` ≤ 604,800,000 milliseconds (7 days); otherwise the draft SHALL be treated as expired and cleared.

**Validates: Requirements 12.3**

### Property 10: Idempotency key constraints and reuse

*For any* generated idempotency key, its length SHALL be between 16 and 128 characters. *For any* retry of a previously attempted draft creation or finalization, the same idempotency key from the original attempt SHALL be reused rather than generating a new one.

**Validates: Requirements 13.1, 13.5**

### Property 11: Analytics step-viewed event deduplication

*For any* sequence of re-renders of the same step without the user navigating away (i.e., the step identity has not changed since the last event), the `kit_candidatura_step_viewed` event SHALL fire exactly once — on the first render — and SHALL NOT fire again until the user navigates to a different step and returns.

**Validates: Requirements 17.1**

---

## Error Handling

### Error Categories

| Category | Source | User-Facing Behavior |
|----------|--------|---------------------|
| Validation errors | Input fields (email, job desc, file) | Inline message below field, Continue button remains disabled |
| Persistence errors | localStorage write failure | Silent degradation — flow continues without persistence (Req 12.6) |
| API errors (draft creation) | `POST /resumes/public/drafts` | Toast/inline error, retry allowed with same idempotency key |
| API errors (finalization) | `POST /resumes/public/{id}/finalize` | Error on Conclusion step, retry button re-calls finalize |
| Payment errors | Mercado Pago / Stripe | Error message on Plans step, all selections preserved, retry without re-entry |
| Polling timeout | Recovery endpoint | Timeout message after 120s, informs user links will be emailed |
| Generation failure | `generationStatus: FAILED` | Error message + retry button on Conclusion step |
| Billing config failure | Price loading | "Plans temporarily unavailable" message, payment action disabled |

### Error State Management

The Zustand store holds an `error: string | null` field. Each step component reads this and renders the appropriate inline error. Clearing the error happens on:
- User modifying the input that caused the error
- User navigating away from the step
- Successful retry of a failed operation

### Retry Strategy

- **Idempotent retries**: Draft creation and finalization use persisted idempotency keys, making retries safe against duplicate processing.
- **Polling resilience**: Up to 2 transient poll failures are tolerated before surfacing an error (following the existing `resume-generation.service.ts` pattern).
- **No automatic retry on user errors**: Validation errors require user correction.

---

## Testing Strategy

### Unit Tests (Vitest + Testing Library)

Focus on specific examples and edge cases:
- Component rendering at each step (correct fields, labels, placeholders)
- Responsive behavior (Dialog vs Drawer switching)
- Accessibility (focus trap, aria-labels, keyboard navigation)
- Step navigation (Next/Back transitions)
- Error states rendering
- Dark mode token resolution

### Property-Based Tests (Vitest + fast-check)

**Library:** `fast-check` (already compatible with Vitest ecosystem)
**Configuration:** Minimum 100 iterations per property test.

Each property test references its design document property:

```typescript
// Tag format example:
// Feature: kit-candidatura-flow, Property 1: Email validation correctness
```

Property tests cover:
1. Email validation (arbitrary strings, valid/invalid emails)
2. Draft persistence round-trip (arbitrary draft objects)
3. Step progress computation (arbitrary step indices and labels)
4. Single-select mutual exclusivity (arbitrary selection sequences)
5. Text length validation (arbitrary strings with various lengths)
6. File validation (arbitrary MIME types and sizes)
7. Resume mode switching (arbitrary mode switch sequences)
8. Polling termination (arbitrary response sequences)
9. Draft TTL expiry (arbitrary timestamp pairs)
10. Idempotency key generation and reuse (arbitrary retry sequences)
11. Analytics deduplication (arbitrary render sequences)

### Integration Tests

- Canvas API service calls (mocked HTTP, verify request payloads and headers)
- Payment flow end-to-end (mocked checkout component)
- Draft recovery on page load (localStorage pre-populated)

### Testing Balance

- **Property tests** handle comprehensive input coverage for pure logic (validation, computation, state transitions)
- **Unit tests** handle UI rendering, specific interactions, and integration points
- **Avoid** excessive unit tests for scenarios already covered by property generators (e.g., don't manually test 10 invalid email formats when the property test covers thousands)
