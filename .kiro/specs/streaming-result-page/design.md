# Design Document: Streaming Result Page & client-side OCR

## Overview

This feature transforms the Canvas resume optimization UX from a single-page loading pattern into a two-page flow with simulated streaming and introduces a client-side OCR option for screenshots (prints) of job descriptions. 
Upon form submission, the user is immediately redirected to `/canvas/resultado`, where skeletons matching the final results layout are displayed, and sections progressively reveal (Score, Improvements, Keywords, PDF Preview) using Framer Motion stagger animations once the API responds.
Additionally, when a user accesses `/canvas` and already has a valid generated resume cached, they are automatically redirected to `/canvas/resultado` to review their results.

## Architecture

### Overall Data & Routing Flow

```
┌────────────────────────────────────────────────────────┐
│                        /canvas                         │
│                    (CanvasFlow.tsx)                    │
└────────────────────────────────────────────────────────┘
       │                                           ▲
       │ 1. Validate & Save Payload                │ 5. Redirect on Mount
       │    (email, resume file base64,             │    if Canvas_State
       │    job description text)                  │    exists (24h TTL)
       ▼                                           │
┌────────────────────────────────────────────────────────┐
│                   /canvas/resultado                    │
│            (page.tsx / ResultFlow.tsx)                 │
└────────────────────────────────────────────────────────┘
       │
       │ 2. Dispatches POST /generate
       │ 3. Displays Skeleton of final result layout
       │ 4. Staggered reveal of cards (Framer Motion)
```

### OCR Flow (Tesseract.js client-side)

```
┌────────────────────────────────────────────────────────┐
│                   Job Description Input                │
│                 (GuidedHeroForm.tsx)                   │
└────────────────────────────────────────────────────────┘
       │                                           ▲
       │ A. Switch to "Print da vaga"              │ D. Text populated,
       │    or Ctrl+V image paste                  │    auto-switches
       ▼                                           │    back to "Texto"
┌────────────────────────────────────────────────────────┐
│                   OcrUploadArea.tsx                    │
│            (Tesseract.js Client Processing)            │
└────────────────────────────────────────────────────────┘
       │
       │ B. Run Tesseract.js worker in browser
       │ C. Show progress: "Extraindo texto..."
```

## Components and Interfaces

### New Components

| Component | Path | Responsibility |
|-----------|------|----------------|
| `ResultPage` | `apps/front/src/app/canvas/resultado/page.tsx` | Next.js App Router page — static metadata, wraps `ResultFlow` |
| `ResultFlow` | `apps/front/src/components/canvas/ResultFlow.tsx` | Client component orchestrating API call, loading skeletons, staggered reveal, and results layout |
| `OcrUploadArea` | `apps/front/src/components/canvas/OcrUploadArea.tsx` | Drag-and-drop zone + file picker + paste container for OCR print files |

*Scope Reduction Note:* To make the implementation as fast as possible and maintain maximum styling agility, all the final cards (Score, Improvements, Keywords, Preview) are rendered inside `ResultFlow.tsx` or using simple local helper components in the same folder, reusing the exact same HTML structure and Tailwind classes from the original `CanvasFlow.tsx`.

### Modified Components

| Component | Change |
|-----------|--------|
| `CanvasFlow.tsx` | Remove the results visual presentation, keeping ONLY the input form. Add `useEffect` to auto-redirect to `/canvas/resultado` if a valid `applin_canvas_resume_state` exists in localStorage. |
| `GuidedHeroForm.tsx` | Add mode selector ("Texto" vs "Print da vaga"). Integrate the `OcrUploadArea` component. Add a global/local listener for `paste` events to automatically capture images from the clipboard and trigger OCR. |
| `canvasRecovery.ts` | Export `INPUT_PAYLOAD_KEY` constant and payload persistence helpers. |

### Interfaces

```typescript
/** localStorage key for temporary input payload */
export const INPUT_PAYLOAD_KEY = 'applin_canvas_input_payload';

/** localStorage key for persisted generation results (existing) */
export const CANVAS_STATE_KEY = 'applin_canvas_resume_state';

/**
 * Serializable representation of the form submission data.
 * Stored in localStorage to survive the page redirect.
 */
export interface InputPayload {
  email: string;
  rawText: string;
  fileBase64: string | null; // File encoded as base64 data URI
  fileName: string | null;
  fileMimeType: string | null;
  jobDescription: string;
  selectedTemplate: string;
  targetLanguage: 'pt' | 'en' | 'es';
  savedAt: number; // epoch ms for TTL check
}

/**
 * State machine for the Result_Page lifecycle.
 */
export type ResultPageStatus =
  | 'loading'       // API call in progress, showing skeletons in-place
  | 'revealing'     // Data received, sections animating in sequentially
  | 'complete'      // All sections visible, checkout CTA shown
  | 'error'         // API error occurred
  | 'recovering';   // Loading from recovery URL params

/**
 * Reveal sequence order — fixed, not configurable.
 */
export const REVEAL_ORDER: readonly string[] = [
  'score',
  'improvements',
  'keywords',
  'preview',
] as const;

export type RevealSection = (typeof REVEAL_ORDER)[number];

/**
 * Stagger configuration for Framer Motion reveal.
 */
export interface RevealConfig {
  /** Delay in ms between each section reveal */
  staggerDelayMs: number; // 400ms default
  /** Duration of each section's entrance animation */
  animationDurationMs: number; // 500ms default
}

/**
 * Error payload for Result_Page error state.
 */
export interface ResultError {
  type: 'timeout' | 'throttle' | 'generic' | 'session_expired';
  message: string;
  retryAfterMs?: number; // for throttle countdown
}
```

## Data Models

### InputPayload Persistence (localStorage)

```typescript
// Write (on Canvas_Form submit)
function persistInputPayload(payload: InputPayload): void {
  localStorage.setItem(INPUT_PAYLOAD_KEY, JSON.stringify(payload));
}

// Read (on Result_Page mount)
function readInputPayload(): InputPayload | null {
  const raw = localStorage.getItem(INPUT_PAYLOAD_KEY);
  if (!raw) return null;
  const parsed: InputPayload = JSON.parse(raw);
  // TTL check: 10 minutes max (input should be consumed quickly)
  const TTL_MS = 10 * 60 * 1000;
  if (Date.now() - parsed.savedAt > TTL_MS) {
    localStorage.removeItem(INPUT_PAYLOAD_KEY);
    return null;
  }
  return parsed;
}

// Cleanup (after successful generation)
function clearInputPayload(): void {
  localStorage.removeItem(INPUT_PAYLOAD_KEY);
}
```

### File Encoding

```typescript
/**
 * Converts a File object to a base64 data URI string
 * for localStorage persistence across page transitions.
 */
async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Reconstructs a File object from a base64 data URI.
 */
function base64ToFile(dataUri: string, fileName: string, mimeType: string): File {
  const [, base64] = dataUri.split(',');
  const byteChars = atob(base64);
  const byteArray = new Uint8Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteArray[i] = byteChars.charCodeAt(i);
  }
  return new File([byteArray], fileName, { type: mimeType });
}
```

### Canvas_State (existing pattern, unchanged)

The existing `CanvasPersistedState` interface and 24-hour TTL logic remain unchanged. The Result_Page writes to it after successful generation using the same key and schema.

## Component Detail: ResultFlow State Machine

```typescript
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function ResultFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<ResultPageStatus>('loading');
  const [error, setError] = useState<ResultError | null>(null);
  const [revealedSections, setRevealedSections] = useState<RevealSection[]>([]);
  const [generationData, setGenerationData] = useState<{
    resumeId: string;
    previewData: Record<string, unknown>;
    analysis: ResumeAnalysis | null;
    publicEditToken: string | null;
  } | null>(null);

  useEffect(() => {
    const resumeId = searchParams.get('resumeId');
    const token = searchParams.get('token');

    if (resumeId && token) {
      // Recovery flow
      setStatus('recovering');
      recoverSession(resumeId, token);
    } else {
      // Generation flow
      const payload = readInputPayload();
      if (!payload) {
        router.replace('/canvas');
        return;
      }
      generateResume(payload);
    }
  }, []);

  // ... generation and recovery logic
}
```

## Reveal Animation Strategy

```typescript
// Framer Motion variants for section reveal
const sectionVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
};

// Stagger logic: reveal sections one by one with 400ms delay
function startRevealSequence(data: GenerationData): void {
  setStatus('revealing');
  REVEAL_ORDER.forEach((section, index) => {
    setTimeout(() => {
      setRevealedSections(prev => [...prev, section]);
      if (index === REVEAL_ORDER.length - 1) {
        setStatus('complete');
      }
    }, index * 400);
  });
}
```

## Error Handling

| Scenario | Detection | User Experience |
|----------|-----------|-----------------|
| Generic HTTP error | `response.status >= 400` (not 429) | Error message + "Voltar ao formulário" button |
| Rate limit (429) | `response.status === 429` | Throttle message + countdown timer + retry button |
| Timeout (120s) | AbortController signal | Timeout message + retry button + WhatsApp link |
| Session expired (recovery) | `response.status === 410 or 401` | Expired message + auto-redirect to `/canvas` after 3s |
| No Input_Payload | `readInputPayload()` returns null | Immediate redirect to `/canvas` |

On any error, the "Voltar ao formulário" button navigates to `/canvas` — the original Input_Payload remains in localStorage so the form can pre-fill.

## Session Recovery Compatibility

Recovery links (`/canvas/resultado?resumeId=X&token=Y`) trigger the same `ResultFlow` component but bypass generation:

1. Detect URL params on mount
2. Call `GET /resumes/public/:resumeId` with `x-resume-edit-token` header
3. On success: persist to Canvas_State, run Progressive_Reveal
4. On failure (410/401): show expired message, redirect to `/canvas`

## State Cleanup Rules

| Event | Input_Payload | Canvas_State |
|-------|--------------|--------------|
| Successful generation | ❌ Remove | ✅ Write (24h TTL) |
| Recovery success | N/A (not present) | ✅ Write (24h TTL) |
| "Start Over" click | ❌ Remove | ❌ Remove |
| Error (any) | ✅ Keep (for retry) | No change |
| TTL expired | Auto-remove (10 min) | Auto-remove (24h) |

## Testing Strategy

### Unit Tests (Example-based)

- **Validation edge cases**: empty email, whitespace-only jobDescription, missing file and rawText
- **Error type classification**: verify specific HTTP status codes map to correct `ResultError.type`
- **Skeleton rendering**: verify all 4 skeleton sections present during loading state
- **Recovery redirect on expired session**: verify 410/401 triggers redirect
- **Start Over action**: verify both localStorage keys are cleared
- **Guard redirect**: verify mount without data redirects to `/canvas`

### Property-Based Tests

- **Input_Payload round-trip** (Property 1): Random valid payloads survive serialize/deserialize
- **File base64 round-trip** (Property 2): Random byte arrays survive encode/decode
- **Validation function** (Property 3): Random input combinations correctly classified as valid/invalid
- **Reveal order** (Property 4): Random valid responses always produce fixed section order
- **Error state transition** (Property 5): Random error responses produce valid error objects
- **Canvas_State persistence** (Property 6): Random successful data persisted with correct structure
- **Input_Payload cleanup** (Property 7): Random successful responses trigger payload removal

### Integration Tests

- **API dispatch on mount**: Verify `POST /resumes/public/generate` is called with correct FormData
- **Recovery flow**: Verify `GET /resumes/public/:id` is called with token header
- **Checkout CTA rendering**: Verify CTA appears after all sections revealed

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Input_Payload serialization round-trip

*For any* valid Input_Payload object (containing non-empty email, jobDescription, and either rawText or file metadata), serializing it to localStorage and then deserializing it back SHALL produce an object structurally equivalent to the original.

**Validates: Requirements 1.1, 2.1**

### Property 2: File binary encoding round-trip

*For any* byte sequence representing a valid file (PDF/DOC/DOCX, ≤5MB), encoding it to base64 via `fileToBase64` and then decoding it via `base64ToFile` SHALL produce a byte-identical result.

**Validates: Requirements 2.2**

### Property 3: Input validation correctness

*For any* combination of email string, jobDescription string, and source input (file presence or rawText), the validation function SHALL return `true` if and only if: the email matches a valid format, the jobDescription is non-empty after trimming, and at least one of file or rawText (trimmed) is present.

**Validates: Requirements 1.2**

### Property 4: Section reveal ordering

*For any* valid Generation_API response, the reveal sequence SHALL always produce sections in the exact order [Score, Improvements, Keywords, Preview], with each section appearing strictly after the previous one.

**Validates: Requirements 5.1**

### Property 5: Error state replaces loading state

*For any* HTTP error response from the Generation_API, the Result_Page state SHALL transition from `'loading'` to `'error'`, and the resulting error object SHALL contain a non-empty message string and a valid error type classification.

**Validates: Requirements 6.1**

### Property 6: Canvas_State persistence with required fields and TTL

*For any* successfully generated or recovered resume data, the Canvas_State object persisted to localStorage SHALL contain all required fields (resumeId, previewData, analysisData, publicEditToken, savedAt) and the `savedAt` timestamp SHALL be within 1 second of the current time.

**Validates: Requirements 7.4, 9.2**

### Property 7: Input_Payload cleanup after successful generation

*For any* successful Generation_API response that is persisted as Canvas_State, the Input_Payload entry SHALL no longer exist in localStorage after the success handler completes.

**Validates: Requirements 9.1**
