# Requirements Document

## Introduction

This feature redesigns the Canvas resume optimization flow to provide instant perceived feedback. Instead of keeping the user waiting on the input page while the AI processes, the system immediately redirects to a dedicated result page (`/canvas/resultado`) upon form submission. The result page displays animated skeleton placeholders and progressively reveals each data section (score, improvements, keywords, preview) with staggered animations as the API response arrives. The backend remains unchanged — only the frontend experience is modified to simulate streaming behavior.

Additionally, this feature introduces an OCR-based job description input mode. Users can upload a screenshot (print) of a job posting, and the system automatically extracts the text using Tesseract.js running entirely in the browser. This eliminates the need for manual transcription of job descriptions from images, with no backend calls or AI processing required for the OCR step.

## Glossary

- **Canvas_Form**: The existing `/canvas` page containing email, resume upload/paste, job description, template, and language inputs
- **Result_Page**: The new dedicated Next.js route at `/canvas/resultado` that displays loading skeletons and final analysis results
- **Skeleton_UI**: Animated placeholder components that mimic the layout of final content sections while data loads
- **Progressive_Reveal**: The staggered animation sequence that fills each content section with real data after the API response is received
- **Canvas_State**: The localStorage-persisted object (key `applin_canvas_resume_state`) containing input data and generated results
- **Input_Payload**: The set of form fields (email, file, rawText, jobDescription, selectedTemplate, targetLanguage) required to call the generation API
- **Generation_API**: The existing `POST /resumes/public/generate` endpoint that processes a resume and returns all data in a single response
- **Section**: One discrete content block on the Result_Page (Score, Improvements, Keywords, Resume_Preview)
- **Job_Input_Mode_Selector**: The tab-style selector on Canvas_Form that allows the user to choose between "Arquivo", "Texto", or "Print da vaga" as the job description input method
- **OCR_Engine**: The Tesseract.js library running entirely in the browser to extract text from images without any backend calls
- **OCR_Upload_Area**: The UI component displayed when "Print da vaga" mode is selected, replacing the job description textarea with an image upload zone
- **OCR_Supported_Formats**: The set of accepted image file types for OCR processing: PNG, JPG, JPEG, WEBP
- **OCR_Processing_State**: The transient loading state displayed while Tesseract.js extracts text from the uploaded image

## Requirements

### Requirement 1: Immediate Redirect on Submit

**User Story:** As a user, I want to see an immediate page transition after clicking "Ver minha análise ATS grátis", so that I feel the system is responding without delay.

#### Acceptance Criteria

1. WHEN the user clicks the submit button on Canvas_Form with valid Input_Payload, THE Canvas_Form SHALL persist the Input_Payload to localStorage and redirect the browser to the Result_Page within 100ms.
2. THE Canvas_Form SHALL validate all required fields (email format, jobDescription non-empty, file or rawText present) before initiating the redirect.
3. IF the Input_Payload fails validation, THEN THE Canvas_Form SHALL display the appropriate error message and remain on the current page without redirecting.

### Requirement 2: Input Payload Persistence

**User Story:** As a user, I want my submitted data to survive the page navigation, so that the result page can use it to call the API.

#### Acceptance Criteria

1. WHEN the Canvas_Form initiates a redirect, THE Canvas_Form SHALL serialize the Input_Payload (email, file metadata, rawText, jobDescription, selectedTemplate, targetLanguage) into localStorage under a dedicated key.
2. THE Canvas_Form SHALL store the actual File object reference using a mechanism compatible with page transitions (base64 encoding or re-reading from an IndexedDB entry) so that the Result_Page can reconstruct the FormData for the API call.
3. IF localStorage is unavailable or full, THEN THE Canvas_Form SHALL fall back to passing essential text fields via URL search params and display a warning that file upload may need to be repeated.

### Requirement 3: Result Page Route

**User Story:** As a user, I want a dedicated result page that loads instantly and shows me progress, so that I stay engaged while the analysis processes.

#### Acceptance Criteria

1. THE Result_Page SHALL be a Next.js App Router page at the path `/canvas/resultado`.
2. WHEN the Result_Page mounts and Input_Payload is present in localStorage, THE Result_Page SHALL immediately dispatch the `POST /resumes/public/generate` request using the stored Input_Payload.
3. IF the Result_Page mounts without Input_Payload in localStorage and without recovery URL params, THEN THE Result_Page SHALL redirect the user back to `/canvas`.

### Requirement 4: Skeleton Loading State

**User Story:** As a user, I want to see the page layout with animated placeholders immediately, so that I understand what content is coming and feel the system is working.

#### Acceptance Criteria

1. WHILE the Generation_API request is in progress, THE Result_Page SHALL display Skeleton_UI components matching the layout of each final Section (Score, Improvements, Keywords, Resume_Preview).
2. THE Skeleton_UI SHALL use Tailwind CSS pulse animations to indicate loading state.
3. WHILE the Generation_API request is in progress, THE Result_Page SHALL display a contextual loading message that rotates through progress steps (similar to existing GeneratingSteps copy) to keep the user engaged.

### Requirement 5: Progressive Section Reveal

**User Story:** As a user, I want to see sections appear one by one with smooth animations after my results are ready, so that the experience feels polished and streaming-like.

#### Acceptance Criteria

1. WHEN the Generation_API response is received successfully, THE Result_Page SHALL reveal each Section in a fixed order: Score first, Improvements second, Keywords third, Resume_Preview fourth.
2. THE Result_Page SHALL apply a staggered delay of 300ms to 500ms between each Section reveal.
3. THE Result_Page SHALL animate each Section reveal using a fade-in combined with a slide-in-from-bottom transition (Framer Motion).
4. WHEN all Sections have been revealed, THE Result_Page SHALL display the checkout CTA and payment options consistent with the current CanvasFlow checkout experience.

### Requirement 6: Error Handling on Result Page

**User Story:** As a user, I want clear feedback if something goes wrong during generation, so that I know what to do next.

#### Acceptance Criteria

1. IF the Generation_API returns an HTTP error, THEN THE Result_Page SHALL replace the Skeleton_UI with an error message describing the issue.
2. IF the Generation_API returns a 429 (rate limit) status, THEN THE Result_Page SHALL display the throttle-specific message and a retry countdown.
3. IF the Generation_API request times out after 120 seconds, THEN THE Result_Page SHALL display a timeout message with options to retry or contact support.
4. WHEN an error is displayed, THE Result_Page SHALL provide a button to return to Canvas_Form with the previously entered data pre-filled from localStorage.

### Requirement 7: Session Recovery Compatibility

**User Story:** As a user, I want recovery links (emailed after generation) to continue working correctly with the new flow, so that I can return to my results later.

#### Acceptance Criteria

1. WHEN the Result_Page loads with `resumeId` and `token` URL query parameters, THE Result_Page SHALL fetch the existing resume session via `GET /resumes/public/:resumeId` using the token header, bypassing the generation step.
2. WHEN session recovery succeeds, THE Result_Page SHALL display the recovered data using the same Progressive_Reveal animation sequence.
3. IF session recovery fails with a 410 or 401 status, THEN THE Result_Page SHALL display a session-expired message and redirect the user to Canvas_Form.
4. THE Result_Page SHALL persist successfully recovered data to Canvas_State in localStorage for subsequent page refreshes within the 24-hour TTL window.

### Requirement 8: Remove Legacy Loading from Canvas Form

**User Story:** As a developer, I want to remove the inline GeneratingSteps loading state from CanvasFlow, so that the code is clean and the old flow does not conflict with the new redirect-based flow.

#### Acceptance Criteria

1. THE Canvas_Form SHALL no longer import or render the GeneratingSteps component after the redirect flow is implemented.
2. THE Canvas_Form SHALL no longer display a lateral preview skeleton during generation (the SkeletonPreview usage during `isGenerating` state).
3. THE Canvas_Form SHALL retain the post-generation result display when Canvas_State is present in localStorage (restored session scenario where user navigates back to `/canvas`).

### Requirement 9: State Cleanup

**User Story:** As a user, I want leftover input data cleaned up after successful generation, so that stale data does not interfere with future sessions.

#### Acceptance Criteria

1. WHEN the Generation_API response is successfully received and persisted as Canvas_State, THE Result_Page SHALL remove the temporary Input_Payload entry from localStorage.
2. THE Result_Page SHALL retain Canvas_State (with resumeId, previewData, analysisData, publicEditToken) in localStorage with the existing 24-hour TTL for session persistence.
3. WHEN the user clicks "Start Over" or equivalent reset action, THE Result_Page SHALL clear both Canvas_State and Input_Payload from localStorage and redirect to Canvas_Form.

### Requirement 10: Job Description Input Mode Selector

**User Story:** As a user, I want to choose between typing or uploading a screenshot of the job description, so that I can use whichever method is most convenient for me.

#### Acceptance Criteria

1. THE Canvas_Form SHALL display a Job_Input_Mode_Selector with two options: "Texto" and "Print da vaga".
2. WHEN the user selects "Print da vaga" in the Job_Input_Mode_Selector, THE Canvas_Form SHALL replace the job description textarea with the OCR_Upload_Area component.
3. WHEN the user selects "Texto" in the Job_Input_Mode_Selector, THE Canvas_Form SHALL display the standard job description textarea.

### Requirement 11: Image Upload for OCR

**User Story:** As a user, I want to upload a screenshot of a job posting via drag-and-drop, file picker, or clipboard paste, so that I can quickly input the job description without manual typing.

#### Acceptance Criteria

1. WHILE the "Print da vaga" mode is active, THE OCR_Upload_Area SHALL accept image uploads via drag-and-drop onto the upload zone.
2. WHILE the "Print da vaga" mode is active, THE OCR_Upload_Area SHALL accept image uploads via a click-to-select file picker dialog.
3. WHILE the "Print da vaga" mode is active, THE OCR_Upload_Area SHALL accept image uploads via Ctrl+V clipboard paste.
4. THE OCR_Upload_Area SHALL accept only files with extensions matching OCR_Supported_Formats (PNG, JPG, JPEG, WEBP).
5. IF the user uploads a file with a format not included in OCR_Supported_Formats, THEN THE OCR_Upload_Area SHALL display an error message indicating the supported formats.

### Requirement 12: Browser-Based OCR Processing

**User Story:** As a user, I want the system to automatically extract text from my uploaded screenshot, so that the job description field is filled without manual effort.

#### Acceptance Criteria

1. WHEN the user selects or drops a valid image in the OCR_Upload_Area, THE OCR_Engine SHALL process the image entirely in the browser using Tesseract.js.
2. WHEN the OCR_Engine completes text extraction, THE Canvas_Form SHALL populate the job description textarea with the extracted text.
3. WHEN the OCR_Engine completes text extraction successfully, THE Canvas_Form SHALL switch the Job_Input_Mode_Selector to "Texto" mode to display the populated textarea.
4. THE OCR_Engine SHALL execute without making any network requests to backend services.

### Requirement 13: OCR Processing States and Feedback

**User Story:** As a user, I want clear visual feedback during and after OCR processing, so that I know what the system is doing and whether it succeeded.

#### Acceptance Criteria

1. WHILE the OCR_Engine is processing an image, THE OCR_Upload_Area SHALL display a loading indicator with the message "Extraindo texto da imagem...".
2. WHEN the OCR_Engine completes extraction and populates the textarea, THE Canvas_Form SHALL display a success notification with the message "Texto identificado e preenchido automaticamente.".
3. IF the OCR_Engine extracts less than 20 characters of text from the image, THEN THE Canvas_Form SHALL display a message informing the user that insufficient text was identified and suggesting a clearer image or manual input.

### Requirement 14: Post-OCR Text Editing

**User Story:** As a user, I want to review and edit the extracted text after OCR, so that I can correct any recognition errors before submitting.

#### Acceptance Criteria

1. WHEN the OCR_Engine populates the job description textarea, THE Canvas_Form SHALL position the cursor at the beginning of the extracted text.
2. WHILE the job description textarea contains OCR-extracted text, THE Canvas_Form SHALL allow unrestricted editing of the text content.
3. IF the user has manually edited the job description textarea and triggers a new OCR extraction, THEN THE Canvas_Form SHALL display a confirmation dialog before overwriting the existing text.

### Requirement 15: OCR Architecture Extensibility

**User Story:** As a developer, I want the OCR implementation to be modular and extensible, so that future image pre-processing capabilities can be added without refactoring.

#### Acceptance Criteria

1. THE OCR_Engine SHALL use Tesseract.js as the text recognition library.
2. THE OCR_Engine SHALL expose an image pre-processing step in its pipeline where OpenCV.js integration can be added in the future without modifying the recognition logic.
3. THE OCR_Engine SHALL perform all processing on the client side without invoking any backend API endpoints.
4. THE OCR_Engine SHALL be implemented as an isolated service module that can be unit-tested independently from the Canvas_Form component.

### Requirement 16: Auto-Redirect on Active Session

**User Story:** As a user, I want to see my previous results directly when opening `/canvas` if they are still valid, so that I don't have to fill the form again.

#### Acceptance Criteria

1. WHEN the Canvas_Form mounts and a valid Canvas_State exists in localStorage, THE Canvas_Form SHALL immediately redirect the browser to the Result_Page `/canvas/resultado`.
2. THE redirect SHALL only happen if the URL does not contain explicit parameters indicating that the user wants to start a new form or reset.

