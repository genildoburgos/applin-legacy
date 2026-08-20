# Design Document — Kit Candidatura Canvas Parity

## Overview

This design describes the incremental enhancement of the Kit Candidatura modal by importing and adapting proven visual and functional resources from the Canvas wizard flow. The goal is conversion parity with Canvas without rebuilding Kit Candidatura — only importing components, adding social proof elements, and enhancing generation UX within the existing modal architecture.

**Key principles:**
- Zero new dependencies — only existing packages
- Reuse Canvas components via direct import (PdfPagePreview, GeneratingSteps, testimonials config)
- Preserve existing Zustand store, StepNavigation footer, and step order
- All colors via Tailwind tokens; all icons via lucide-react

**Priority order by conversion impact:**
1. PlansStep social proof (testimonials, PH badge, marquee, bold CTA)
2. ResumeStep real PDF preview
3. ConclusionStep generation UX (Framer Motion, elapsed timer, tips)
4. Checkout tracking states

## Architecture

The feature modifies three existing step components within the Kit Candidatura modal, adding no new pages or routes.

```mermaid
graph TB
    subgraph Kit Candidatura Modal
        PlansStep[PlansStep.tsx]
        ResumeStep[ResumeStep.tsx]
        ConclusionStep[ConclusionStep.tsx]
    end

    subgraph Shared / Canvas Components
        PdfPagePreview["@/components/canvas/PdfPagePreview"]
        GeneratingSteps["@/components/canvas/GeneratingSteps"]
        LandingConfig["@/config/landing-config.ts (testimonials)"]
        Billing["@/lib/billing.ts (formatPlanPrice)"]
    end

    subgraph Zustand Store
        Store["useKitCandidaturaStore"]
    end

    PlansStep --> LandingConfig
    PlansStep --> Billing
    ResumeStep --> PdfPagePreview
    ConclusionStep --> GeneratingSteps
    PlansStep --> Store
    ResumeStep --> Store
    ConclusionStep --> Store
```

**Architectural decisions:**
- Components are imported directly — no wrapper abstractions or prop adapters needed since Canvas components already expose the required interfaces (`PdfPagePreview` takes `file` + `onError`, `GeneratingSteps` takes `elapsedSeconds`)
- Testimonial carousel logic is implemented inline in PlansStep (same pattern as CanvasPreGenerationOffer) rather than extracted into a shared component, because the layout context differs significantly between the two
- Checkout tracking state is managed via a local `useState` in PlansStep, not added to Zustand, because it is ephemeral and scoped to a single render lifecycle
- The marquee uses inline `<style>` with `@keyframes` (same as Canvas) to avoid build-tool-specific CSS module setup

## Components and Interfaces

### PlansStep Modifications

**New sections (DOM order top-to-bottom):**
1. Plan cards grid (existing — updated feature lists)
2. Social proof row (Product Hunt badge + "+1.800 currículos gerados")
3. ATS marquee
4. Testimonial carousel
5. Bold CTA (replaces StepNavigation continue for payment initiation)

**Testimonial carousel interface:**
```typescript
// State
const [activeTestimonial, setActiveTestimonial] = useState(0);

// Auto-rotation: 6s interval, reset on user interaction
useEffect(() => {
  const interval = setInterval(() => {
    setActiveTestimonial((prev) =>
      prev === testimonials.length - 1 ? 0 : prev + 1
    );
  }, 6000);
  return () => clearInterval(interval);
}, [activeTestimonial]); // reset on manual navigation
```

**Bold CTA mapping:**
```typescript
const CTA_LABELS: Record<PlanId, string> = {
  CURRICULUM_PRO: 'DESBLOQUEAR CURRÍCULO PRO',
  APPLICATION_KIT: 'DESBLOQUEAR CANDIDATURA',
  INTERVIEW_KIT: 'DESBLOQUEAR CANDIDATURA + ENTREVISTA',
};
// Rendered: `${CTA_LABELS[selectedPlan]} · ${formatPlanPrice(selectedPlan, region, lang)}`
```

**Checkout tracking state machine:**
```typescript
type CheckoutTrackingState =
  | 'idle'
  | 'creating'
  | 'waiting'
  | 'popup_blocked'
  | 'processing'
  | 'error'
  | 'expired';

const [checkoutState, setCheckoutState] = useState<CheckoutTrackingState>('idle');
const [checkoutError, setCheckoutError] = useState<string | null>(null);
```

**Extended plan features config:**
```typescript
const PLAN_FEATURES: Record<PlanId, string[]> = {
  CURRICULUM_PRO: [
    'Currículo profissional revisado e organizado com IA',
    '3 modelos profissionais compatíveis com ATS',
    'PDF + DOCX editável',
    'Edição e histórico salvos no app',
  ],
  APPLICATION_KIT: [
    'Currículo adaptado especificamente para a vaga escolhida',
    'Relatório de compatibilidade e palavras-chave',
    'Carta de apresentação personalizada',
    'Mensagens para WhatsApp e e-mail do recrutador',
    'Pontos fortes e pontos que merecem atenção na vaga',
    'Tudo incluso no Currículo Pro',
  ],
  INTERVIEW_KIT: [
    'Perguntas prováveis e respostas sugeridas',
    'Roteiro de apresentação de 30s e 60s',
    'Pontos fortes e possíveis objeções a antecipar',
    'Tudo incluso na Candidatura para a Vaga',
  ],
};
```

### ResumeStep Modifications

**New: Real PDF preview in collapsible area**

When `fileMimeType === 'application/pdf'`, render `PdfPagePreview` instead of the static FileText icon:

```typescript
import PdfPagePreview from '@/components/canvas/PdfPagePreview';

// Inside collapsible preview area:
{fileMimeType === 'application/pdf' && fileObject ? (
  <PdfPagePreview file={fileObject} onError={() => setPdfError(true)} />
) : fileMimeType?.startsWith('image/') && fileObject ? (
  <img src={URL.createObjectURL(fileObject)} alt="Preview" className="max-w-[280px]" />
) : (
  <FallbackPreview mimeType={fileMimeType} />
)}
```

**Key consideration:** `PdfPagePreview` requires a `File` object, but ResumeStep currently stores `fileBase64`. The component must retain the raw `File` reference in local state for preview purposes while still persisting the base64 to the store.

```typescript
const [fileObject, setFileObject] = useState<File | null>(null);
const [pdfError, setPdfError] = useState(false);
```

### ConclusionStep Modifications

**Replace CSS animations with Framer Motion:**

Import `motion` from `framer-motion` and `GeneratingSteps` from Canvas:

```typescript
import { motion } from 'framer-motion';
import GeneratingSteps from '@/components/canvas/GeneratingSteps';
```

**Elapsed timer implementation:**
```typescript
const [elapsedSeconds, setElapsedSeconds] = useState(0);
const timerRef = useRef<NodeJS.Timeout | null>(null);

useEffect(() => {
  const isGenerating = ['queued', 'processing', 'idle'].includes(generationStatus);
  if (isGenerating) {
    setElapsedSeconds(0);
    timerRef.current = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
  } else {
    if (timerRef.current) clearInterval(timerRef.current);
  }
  return () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };
}, [generationStatus]);
```

**Tips card with distinct icons:**
```typescript
import { Clock3, PencilLine, Lightbulb } from 'lucide-react';
// Rendered as 3 entries with separators, each 16×16 with text-brand color
```

## Data Models

No new database entities or API endpoints. All changes are frontend-only.

**Existing data structures reused:**

| Structure | Location | Usage |
|-----------|----------|-------|
| `TestimonialItem` | `@/config/landing-config.ts` | Carousel in PlansStep |
| `PlanId` | `@/lib/billing.ts` | CTA label mapping |
| `KitCandidaturaDraft` | Store domain | File reference for preview |
| `GenerationStatus` | Store | Timer start/stop trigger |

**New local state additions (not persisted):**

| Component | State | Type | Purpose |
|-----------|-------|------|---------|
| PlansStep | `activeTestimonial` | `number` | Current carousel index |
| PlansStep | `checkoutState` | `CheckoutTrackingState` | Payment lifecycle tracking |
| PlansStep | `checkoutError` | `string \| null` | Error message from billing |
| ResumeStep | `fileObject` | `File \| null` | Raw file for PdfPagePreview |
| ResumeStep | `pdfError` | `boolean` | Fallback trigger |
| ConclusionStep | `elapsedSeconds` | `number` | Timer counter |

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Testimonial rendering completeness

*For any* testimonial item from the `testimonials` array, when rendered in the PlansStep carousel, the output SHALL contain the testimonial's `text`, `name`, and `context` fields, and SHALL display either the `imageSrc`/`photoUrl` as an image or the `initials` field in a circular placeholder when no image source is available.

**Validates: Requirements 1.2**

### Property 2: Navigation dots count parity

*For any* testimonials array of length N (N ≥ 1), the PlansStep carousel SHALL render exactly N navigation dots, with exactly one dot highlighted using the `brand` color token at any given time.

**Validates: Requirements 1.6**

### Property 3: CTA text format correctness per plan

*For any* selected `PlanId` value from the set {CURRICULUM_PRO, APPLICATION_KIT, INTERVIEW_KIT}, the CTA button text SHALL equal the concatenation of the plan's uppercase label, the literal string " · ", and the output of `formatPlanPrice(planId, 'BR', 'pt')`, rendered in uppercase with font-weight bold.

**Validates: Requirements 4.1, 4.2, 4.3**

### Property 4: Staggered animation delay

*For any* step item at zero-based index `i` in the ConclusionStep generation steps list, its entry animation delay SHALL equal `i * 100` milliseconds.

**Validates: Requirements 6.4**

### Property 5: Elapsed timer message threshold

*For any* elapsed seconds value `t` while `generationStatus` is one of "queued", "processing", or "idle": if `t > 50`, the ConclusionStep SHALL display a delay warning message; if `t ≤ 50`, the ConclusionStep SHALL display the standard progress message.

**Validates: Requirements 7.2, 7.3**

### Property 6: Feature item rendering correctness

*For any* feature string in the `PLAN_FEATURES` configuration constant for any plan, the rendered plan card SHALL contain a Check icon followed by that exact feature text string.

**Validates: Requirements 10.4**

## Error Handling

| Scenario | Component | Behavior |
|----------|-----------|----------|
| PdfPagePreview fails to render | ResumeStep | `onError` callback sets `pdfError = true`, renders FileText icon fallback with "Documento PDF" + "Pronto para processamento" |
| Checkout creation fails | PlansStep | Sets `checkoutState = 'error'`, displays error message from billing service + retry button |
| Popup blocked by browser | PlansStep | Sets `checkoutState = 'popup_blocked'`, shows instruction message + retry button |
| Checkout session expires | PlansStep | Sets `checkoutState = 'expired'`, shows expiry message + reset button that returns to idle |
| Generation polling timeout | ConclusionStep | Existing timeout handling via store `generationStatus = 'timeout'`, timer stops |
| Generation fails | ConclusionStep | Existing failure handling via store, timer stops, retry button shown |
| PDF.js CDN script fails to load | ResumeStep (via PdfPagePreview) | PdfPagePreview internally handles and invokes `onError` → fallback UI |
| Timer not cleared on unmount | ConclusionStep | `useEffect` cleanup clears interval via `timerRef` |

## Testing Strategy

**Framework:** Vitest 3 + Testing Library (existing in `apps/front`)

### Unit Tests (Example-Based)

| Test | Component | What it verifies |
|------|-----------|------------------|
| Renders PH badge with 5 stars and "5.0" | PlansStep | Req 2.1 |
| Renders "+1.800 currículos gerados" | PlansStep | Req 2.2 |
| Marquee contains duplicated platform list | PlansStep | Req 3.1 |
| Auto-rotates testimonial after 6s (fake timers) | PlansStep | Req 1.3 |
| Manual dot click shows correct testimonial | PlansStep | Req 1.4 |
| Loading state shows spinner + "Otimizando..." | PlansStep | Req 4.4 |
| PDF upload renders PdfPagePreview | ResumeStep | Req 5.1 |
| DOCX upload shows FileText fallback | ResumeStep | Req 5.4 |
| PdfPagePreview error triggers fallback | ResumeStep | Req 5.3 |
| Timer starts when generating status | ConclusionStep | Req 7.1 |
| Timer stops on completed/failed/timeout | ConclusionStep | Req 7.4 |
| Timer cleanup on unmount | ConclusionStep | Req 7.5 |
| Tips card shows 3 entries with correct icons | ConclusionStep | Req 8.1–8.4 |
| Tips hidden when generation ends | ConclusionStep | Req 8.5 |
| Checkout tracking states render correct UI | PlansStep | Req 9.1–9.7 |
| Selected plan features visible on mobile | PlansStep | Req 10.5 |

### Property-Based Tests

**Library:** fast-check (already available via Vitest ecosystem)
**Iterations:** Minimum 100 per property test

Each property test is tagged with: `Feature: kit-candidatura-canvas-parity, Property {N}: {title}`

| Property # | Test description | Generator strategy |
|------------|-----------------|-------------------|
| 1 | Testimonial rendering completeness | Generate arbitrary `TestimonialItem` objects with optional `imageSrc`/`photoUrl` |
| 2 | Navigation dots count parity | Generate arrays of 1–20 testimonial items |
| 3 | CTA text format per plan | Generate from set of 3 `PlanId` values |
| 4 | Staggered animation delay | Generate integer indices 0–10 |
| 5 | Elapsed timer message threshold | Generate integers 0–300 for elapsed seconds |
| 6 | Feature item rendering | Generate plan IDs and pick random features from corresponding config |

### Integration Tests

- Full modal flow: open → fill steps → reach PlansStep → verify all social proof sections render
- Payment flow: initiate checkout → verify state transitions (creating → waiting → processing)

### Smoke Tests

- `npm run build` passes without TypeScript errors (Req 11.5)
- No new entries in `package.json` dependencies (Req 12.3)
- Existing Canvas and Kit Candidatura tests pass after changes (Req 11.5)
