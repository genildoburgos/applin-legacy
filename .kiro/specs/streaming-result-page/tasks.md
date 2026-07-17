# Implementation Plan: Canvas Flow Redesign & Client-side OCR

## Overview

Transform the Canvas resume optimization UX into a two-page flow with client-side OCR for job posting screenshots. On form submission, redirect the user immediately to `/canvas/resultado` to show the final layout with skeletons and run the AI optimization, revealing the completed results progressively. When a user with a valid generated resume session visits `/canvas`, redirect them automatically to `/canvas/resultado`. All changes are frontend-only.

## Tasks

### 1. Setup OCR Dependencies & Utilities
- [ ] 1.1 Install `tesseract.js` in `apps/front`
  - Run `npm install tesseract.js` inside the frontend application.
- [ ] 1.2 Implement localStorage & file base64 encoding helper utilities
  - Create `apps/front/src/components/canvas/resultTypes.ts` with types `InputPayload`, `ResultPageStatus`, and relevant constants.
  - Create `apps/front/src/components/canvas/fileEncoding.ts` to convert File objects to/from base64 (for persisting in localStorage).
  - Add payload helpers `persistInputPayload`, `readInputPayload`, and `clearInputPayload` in `canvasRecovery.ts`.
  - _Requirements: 2.1, 2.2, 9.1_

### 2. Implement Client-Side OCR & Job Input Improvements
- [ ] 2.1 Create the `OcrUploadArea` component
  - Create `apps/front/src/components/canvas/OcrUploadArea.tsx`.
  - Provide a clean drag-and-drop / file selector zone for images (PNG, JPG, JPEG, WEBP).
  - Integrate `Tesseract.js` for browser-based text extraction.
  - Show a loader with real-time extraction progress (`progress` field from Tesseract logs).
  - Return extracted text to parent on completion.
  - _Requirements: 11.1, 11.2, 11.3, 11.4, 11.5, 12.1, 12.4, 13.1_
- [ ] 2.2 Update `GuidedHeroForm.tsx` to integrate OCR & Clipboard Paste listener
  - Add a selector at the top of the job description block: "Texto" and "Print da vaga".
  - If "Print da vaga" is selected, render `OcrUploadArea`. When text is returned, switch back to "Texto" and populate textarea.
  - Add validation warnings if extracted text is too short (<20 chars).
  - Add a window/container level `paste` listener: if the user pastes an image file (`item.type.startsWith('image/')`), automatically switch to "Print da vaga" mode and begin OCR.
  - _Requirements: 10.1, 10.2, 10.3, 12.2, 12.3, 13.2, 13.3, 14.1, 14.2, 14.3_

### 3. Create the Dedicated Result Page Route & Orchestrator
- [ ] 3.1 Create `/canvas/resultado` page route
  - Create `apps/front/src/app/canvas/resultado/page.tsx` wrapping the main results component with Suspense.
  - _Requirements: 3.1_
- [ ] 3.2 Create the `ResultFlow` component & Skeletons
  - Create `apps/front/src/components/canvas/ResultFlow.tsx`.
  - Mirror the exact 2-column layout of the original results: left column for Score, Improvements, Keywords, and Report; right column for PDF preview.
  - Implement a loading state displaying Tailwind `animate-pulse` skeletons inside each of these cards/components, along with the rotating loading messages.
  - On mount: 
    - If `resumeId` and `token` are in URL params (Recovery flow) $\rightarrow$ fetch using `GET /resumes/public/:resumeId`.
    - If no URL params, load `InputPayload` from localStorage. If found, call `POST /resumes/public/generate`.
    - If neither is found, redirect to `/canvas`.
  - _Requirements: 3.2, 3.3, 4.1, 4.2, 4.3, 6.1, 6.2, 6.3, 6.4, 7.1, 7.2, 7.3, 7.4_

### 4. Wire Progressive Reveal, Actions & State Cleanup
- [ ] 4.1 Implement staggered animation reveal sequence
  - When the generate/recovery API response returns successfully, start a timer sequence to progressively toggle cards visibility (Score $\rightarrow$ Improvements $\rightarrow$ Keywords $\rightarrow$ PDF Preview) with a ~300ms delay between sections.
  - Wrap sections in Framer Motion animations (fade-in + slide-up).
  - Keep the checkout CTA hidden until the reveal sequence completes.
  - Save completed results to `applin_canvas_resume_state` and clear `applin_canvas_input_payload`.
  - _Requirements: 5.1, 5.2, 5.3, 5.4, 9.1, 9.2_
- [ ] 4.2 Port interactive modals and actions to `ResultFlow`
  - Re-integrate "Edit Resume" modal, template/language picker modals, and Checkout actions.
  - Implement "Recomeçar do zero" clearing both localStorage keys.
  - _Requirements: 9.3_

### 5. Simplify CanvasFlow.tsx & Implement Auto-Redirect
- [ ] 5.1 Refactor `CanvasFlow.tsx` submission to redirect
  - Replace the inline API call and generating overlays. On form submission, serialize form data to localStorage as `InputPayload` and call `router.push('/canvas/resultado')`.
  - _Requirements: 1.1, 1.2, 1.3, 8.1, 8.2_
- [ ] 5.2 Implement active session auto-redirect
  - Add an effect on mount in `CanvasFlow.tsx`: if a valid `applin_canvas_resume_state` is present in localStorage, redirect immediately to `/canvas/resultado`.
  - Ensure the redirect is bypassed if a specific query parameter (like `?new=true` or reset action) is present.
  - _Requirements: 16.1, 16.2_

### 6. Verification
- [ ] 6.1 Manual end-to-end flow test
  - Verify redirect, skeleton presentation, staggered card reveal, OCR text extraction via drop, selector, and clipboard pasting, session recovery links, and state cleanup.
- [ ] 6.2 Frontend build verification
  - Run `npm run build` in `apps/front` to ensure TypeScript compilation and bundler settings compile correctly with Tesseract.js.
