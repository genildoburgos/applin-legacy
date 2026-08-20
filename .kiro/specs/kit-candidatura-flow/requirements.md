# Requirements Document

## Introduction

This document specifies the requirements for the "Kit Candidatura" page and flow — a new standalone entry point at `/kitCandidatura` in the Applin frontend (`apps/front`). The feature replicates the professional step-by-step modal UI pattern from the "Troca de Titularidade" flow (site_omnilink) but applies Applin's yellow branding, Applin's canvas questions/steps, and Applin's backend API integrations. The goal is to provide an alternative, focused onboarding experience for users who want to create their Candidacy Kit through a guided wizard-style modal rather than the existing canvas page.

## Glossary

- **Kit_Candidatura_Page**: The Next.js page component rendered at `/kitCandidatura` containing the start section and flow modal
- **Start_Section**: The initial section visible on the page that prompts the user for their email and opens the flow modal
- **Flow_Modal**: A full-screen modal (sheet on mobile) containing the step-by-step wizard for the Kit Candidatura process
- **Step_Progress**: A progress bar component displayed at the top of the Flow_Modal showing the current step relative to total steps
- **Canvas_API**: The existing Applin backend endpoints for resume draft creation, finalization, extraction, and recovery (`/resumes/public/drafts`, `/resumes/public/{id}/finalize`, `/resumes/public/{id}/recovery`)
- **Draft_Session**: The localStorage-persisted state representing the user's in-progress Kit Candidatura data
- **Payment_Checkout**: The payment integration using Mercado Pago (Brazil) and Stripe (international) for unlocking the full Candidacy Kit
- **Situation_Step**: The wizard step where the user selects their professional situation (working_change, unemployed, returning, first_job, career_change)
- **Experience_Step**: The wizard step where the user selects their experience type (formal, self_employed, odd_jobs, mixed, new_area)
- **Job_Step**: The wizard step where the user pastes the target job description
- **Resume_Step**: The wizard step where the user provides their resume (file upload or text paste)
- **Plans_Step**: The wizard step where the user selects a plan and proceeds to payment
- **Conclusion_Step**: The final wizard step showing processing status, results, and download links

## Requirements

### Requirement 1: Kit Candidatura Page Route

**User Story:** As a user, I want to access a dedicated Kit Candidatura page at `/kitCandidatura`, so that I can start the guided resume optimization process from a focused entry point.

#### Acceptance Criteria

1. THE Kit_Candidatura_Page SHALL render at the route `/kitCandidatura` within the `(pt)` route group and return HTTP 200 on successful access
2. THE Kit_Candidatura_Page SHALL use the `noindex, follow` robots directive
3. THE Kit_Candidatura_Page SHALL render the Start_Section as the sole content section within the page main area
4. THE Kit_Candidatura_Page SHALL include page metadata with a non-empty `title` of at most 60 characters and a non-empty `description` of at most 160 characters, both in Portuguese (PT-BR)
5. WHEN the route `/kitCandidatura` is accessed, THE Kit_Candidatura_Page SHALL inherit the `(pt)` route group layout including the `metadataBase` set to `https://applin.com.br`

### Requirement 2: Start Section

**User Story:** As a user, I want to see a clear entry point that asks for my email to begin the Kit Candidatura process, so that I understand what is required to start.

#### Acceptance Criteria

1. THE Start_Section SHALL display an email input field with the label "Informe seu e-mail pessoal para iniciar o processo de solicitação de kit de candidatura" and a maximum input length of 254 characters
2. THE Start_Section SHALL validate the email format on each input change, enabling the start button only when the value contains exactly one "@" symbol, at least one character before "@", and a domain portion containing at least one "." after "@"
3. WHEN the user submits a valid email, THE Start_Section SHALL open the Flow_Modal at the email confirmation step
4. THE Start_Section SHALL display a primary action button styled with Applin yellow color scheme (background-color based on the Applin brand yellow), rendered in disabled state when the email input is empty or invalid
5. IF the user submits an invalid email, THEN THE Start_Section SHALL display an inline error message indicating the email format is invalid, and SHALL remove the error message when the user modifies the input to a valid format
6. THE Start_Section SHALL persist the entered email into the Draft_Session upon successful validation and Flow_Modal opening
7. IF the Draft_Session persistence fails due to a system or network error, THEN THE Start_Section SHALL display an inline error message indicating the process could not be started and SHALL keep the entered email in the input field

### Requirement 3: Flow Modal Layout

**User Story:** As a user, I want the step-by-step wizard to appear as a full-screen modal with clear navigation controls, so that I can focus on each step without distractions.

#### Acceptance Criteria

1. THE Flow_Modal SHALL render as a full-screen overlay (100dvh height, 100% width) on viewports narrower than 768px
2. THE Flow_Modal SHALL render as a centered modal with maximum height of 96vh and maximum width of 600px on viewports 768px and wider
3. THE Flow_Modal SHALL display an X (close) button in the top-right corner with an accessible label of "Fechar" to dismiss the modal
4. THE Flow_Modal SHALL NOT display any product logo inside the modal header
5. THE Flow_Modal SHALL display the Step_Progress component in the modal header below the step title
6. THE Flow_Modal SHALL support a sticky footer area for navigation buttons (Continue/Back) that remains visible regardless of content scroll position
7. WHILE the Flow_Modal is open, THE Flow_Modal SHALL trap keyboard focus within the modal so that Tab and Shift+Tab cycle only through focusable elements inside the modal
8. WHEN the user presses the Escape key while the Flow_Modal is open, THE Flow_Modal SHALL initiate the close action
9. WHILE the Flow_Modal is open, THE Kit_Candidatura_Page SHALL prevent background scroll (body overflow hidden)
10. THE Flow_Modal SHALL use Applin yellow as the primary accent color for the progress bar fill and the Continue button background
11. IF the user triggers the close action and the current step contains user-entered data that has not been submitted, THEN THE Flow_Modal SHALL display a confirmation prompt indicating potential data loss before dismissing

### Requirement 4: Step Progress Indicator

**User Story:** As a user, I want to see my progress through the wizard steps, so that I know how far along I am in the process.

#### Acceptance Criteria

1. THE Step_Progress SHALL display the current step number and total step count in the format "Etapa {current} de {total} — {label}", where current is a value from 1 to total and label is the name of the current step truncated to a maximum of 40 characters
2. THE Step_Progress SHALL render a horizontal progress bar whose filled width equals (current step / total steps) × 100%, rounded to the nearest integer percentage
3. THE Step_Progress SHALL use the Applin brand yellow design token for the filled portion of the progress bar and a neutral gray for the unfilled portion
4. WHILE the viewport width is at least 768px, THE Step_Progress SHALL display all step labels in a horizontal list below the progress bar
5. WHILE the viewport width is below 768px, THE Step_Progress SHALL hide the horizontal step label list and display only the "Etapa {current} de {total} — {label}" text and the progress bar

### Requirement 5: Email Confirmation Step (Step 1)

**User Story:** As a user, I want to confirm my email inside the modal, so that I can verify or change the email entered on the start section.

#### Acceptance Criteria

1. WHEN the Flow_Modal opens, THE Flow_Modal SHALL display the email confirmation step as the first step with the email field pre-filled with the value entered in the Start_Section
2. THE Flow_Modal SHALL allow the user to edit the pre-filled email up to a maximum of 254 characters
3. THE Flow_Modal SHALL validate the email field against standard email format (local-part@domain with at least one dot in the domain) and SHALL keep the Continue button disabled while the field is empty or the format is invalid
4. IF the email field contains an invalid format, THEN THE Flow_Modal SHALL display an inline validation message below the field indicating the expected format
5. WHEN the user clicks Continue with a valid email, THE Flow_Modal SHALL advance to the Situation_Step

### Requirement 6: Situation Step (Step 2)

**User Story:** As a user, I want to select my current professional situation, so that the system can tailor the resume optimization to my context.

#### Acceptance Criteria

1. THE Situation_Step SHALL display five mutually exclusive selectable options: "Empregado buscando mudança", "Desempregado", "Retornando ao mercado", "Primeiro emprego", "Transição de carreira", with only one option selectable at a time
2. THE Situation_Step SHALL map user selections to the values: working_change, unemployed, returning, first_job, career_change
3. THE Situation_Step SHALL display the Continue button in a disabled state until the user selects an option; WHEN the user selects an option, THE Situation_Step SHALL enable the Continue button
4. WHEN the user presses the Continue button, THE Situation_Step SHALL persist the selected situation value in the Draft_Session before navigating to the next step
5. THE Situation_Step SHALL display a Back button that returns to Step 1 without clearing the selected situation value from the Draft_Session
6. IF the Draft_Session already contains a previously saved situation value when the step is displayed, THEN THE Situation_Step SHALL pre-select the corresponding option
7. IF persisting the selected situation value to the Draft_Session fails, THEN THE Situation_Step SHALL display an error message indicating the save failed and SHALL NOT navigate to the next step

### Requirement 7: Experience Step (Step 3)

**User Story:** As a user, I want to indicate my experience type, so that the system can better understand my professional background.

#### Acceptance Criteria

1. THE Experience_Step SHALL display five mutually exclusive selectable options: "Formal (CLT/PJ)", "Autônomo", "Bicos/Freelancer", "Misto", "Área nova (sem experiência prévia)", allowing exactly one selection at a time
2. THE Experience_Step SHALL map user selections to the values: formal, self_employed, odd_jobs, mixed, new_area
3. WHEN the user selects an option, THE Experience_Step SHALL visually indicate the selected option, deselect any previously selected option, and enable the Continue button
4. WHEN the user presses the Continue button, THE Experience_Step SHALL persist the selected experience type in the Draft_Session before navigating to the next step
5. IF the Draft_Session already contains a previously saved experience type when the step is loaded, THEN THE Experience_Step SHALL pre-select the corresponding option and display the Continue button enabled
6. IF persisting the selection to the Draft_Session fails, THEN THE Experience_Step SHALL display an error message indicating the save failed and remain on the current step without navigating forward
7. THE Experience_Step SHALL display a Back button that returns to Step 2 without discarding the current selection from the Draft_Session

### Requirement 8: Job Description Step (Step 4)

**User Story:** As a user, I want to paste the job posting I am applying for, so that the system can align my resume with the specific position.

#### Acceptance Criteria

1. THE Job_Step SHALL display a multi-line text area with the placeholder "Cole aqui a descrição da vaga que deseja se candidatar"
2. THE Job_Step SHALL enable the Continue button only when the job description text, after trimming leading and trailing whitespace, contains between 50 and 10,000 characters
3. WHEN the user navigates away from Step 4 by pressing Continue or Back, THE Job_Step SHALL persist the current job description text in the Draft_Session
4. THE Job_Step SHALL display a Back button that returns to Step 3
5. IF the user enters fewer than 50 characters (after trimming) and attempts to continue, THEN THE Job_Step SHALL display a validation message indicating the minimum length requirement and keep the user on Step 4
6. WHEN the user returns to Step 4 from a subsequent step or via the Back button from Step 5, THE Job_Step SHALL pre-populate the text area with the job description previously stored in the Draft_Session

### Requirement 9: Resume Input Step (Step 5)

**User Story:** As a user, I want to provide my current resume via file upload or text paste, so that the system can extract and optimize my professional data.

#### Acceptance Criteria

1. THE Resume_Step SHALL offer two mutually exclusive input modes: file upload and text paste. WHEN the user provides input in one mode, THE Resume_Step SHALL clear any content previously entered in the other mode.
2. THE Resume_Step SHALL accept PDF and DOCX file formats for upload (maximum 5MB). WHEN the user uploads a second file, THE Resume_Step SHALL replace the previously uploaded file.
3. THE Resume_Step SHALL accept plain text paste between 100 and 50,000 characters as an alternative to file upload.
4. WHEN the user uploads a valid file, THE Resume_Step SHALL display the file name and a remove button.
5. WHEN the user clicks the remove button, THE Resume_Step SHALL delete the uploaded file reference, clear the displayed file name, and disable the Continue button until new content is provided.
6. THE Resume_Step SHALL require either an uploaded file or text content (minimum 100 characters) before enabling the Continue button.
7. THE Resume_Step SHALL persist the resume data (file as base64 or raw text) in the Draft_Session.
8. THE Resume_Step SHALL display a Back button that returns to Step 4.
9. IF the user uploads a file exceeding 5MB, THEN THE Resume_Step SHALL display an error message indicating the file size limit and SHALL NOT store the file.
10. IF the user uploads an unsupported file format, THEN THE Resume_Step SHALL display an error message listing accepted formats (PDF, DOCX) and SHALL NOT store the file.
11. IF the user pastes text exceeding 50,000 characters, THEN THE Resume_Step SHALL display an error message indicating the maximum character limit and SHALL NOT enable the Continue button.

### Requirement 10: Plans and Payment Step (Step 6)

**User Story:** As a user, I want to select a plan and complete payment, so that I can unlock the full Candidacy Kit with all deliverables.

#### Acceptance Criteria

1. THE Plans_Step SHALL display all plan options with their respective prices retrieved from the billing configuration at render time, showing at least the plan name and price formatted in the user's currency
2. WHEN the user's locale is Brazil, THE Plans_Step SHALL open the Applin checkout component using Mercado Pago as the payment provider, and WHEN the user's locale is international, THE Plans_Step SHALL open the Applin checkout component using Stripe as the payment provider
3. WHEN the user selects a plan and initiates payment, THE Plans_Step SHALL create a public draft via the Canvas_API before proceeding to the payment flow
4. WHEN the user completes payment successfully, THE Plans_Step SHALL advance to the Conclusion_Step
5. THE Plans_Step SHALL display a Back button that returns to Step 5
6. IF payment fails, THEN THE Plans_Step SHALL display an error message indicating the payment was not completed, preserve all user selections, and allow the user to retry payment without re-entering data
7. IF the billing configuration fails to load, THEN THE Plans_Step SHALL display an error message indicating that plans are temporarily unavailable and SHALL disable the payment initiation action

### Requirement 11: Conclusion Step (Step 7)

**User Story:** As a user, I want to see the processing status and access my generated Kit deliverables, so that I can download my optimized resume and related materials.

#### Acceptance Criteria

1. WHEN the Conclusion_Step loads after successful payment, THE Conclusion_Step SHALL initiate the draft finalization call to the Canvas_API
2. WHILE the draft is being processed (QUEUED or PROCESSING status), THE Conclusion_Step SHALL display a loading state with a processing indicator that communicates the current status (QUEUED or PROCESSING)
3. WHEN the generation completes (COMPLETED status), THE Conclusion_Step SHALL display a success confirmation message and inform the user that the Kit download links will be sent to their registered email
4. THE Conclusion_Step SHALL inform the user that download links will be sent to their email
5. IF the generation fails (FAILED status), THEN THE Conclusion_Step SHALL display an error message and provide a retry option that re-initiates the draft finalization call to the Canvas_API
6. THE Conclusion_Step SHALL poll the Canvas_API recovery endpoint at 1-second intervals for a maximum duration of 120 seconds
7. THE Conclusion_Step SHALL NOT display Back navigation (the process is completed or processing)
8. IF the polling reaches the 120-second maximum duration without receiving a COMPLETED or FAILED status, THEN THE Conclusion_Step SHALL stop polling and display a timeout message informing the user that the Kit is still being generated and download links will be sent to their email when ready

### Requirement 12: Draft Persistence

**User Story:** As a user, I want my progress to be saved locally, so that I can resume the flow if I accidentally close the browser or navigate away.

#### Acceptance Criteria

1. WHEN a step is completed, THE Draft_Session SHALL persist all user inputs for that step to localStorage within 1 second
2. WHEN the Kit_Candidatura_Page loads, THE Kit_Candidatura_Page SHALL check for an existing Draft_Session in localStorage
3. IF a Draft_Session exists with a non-empty draftId and an updatedAt timestamp within the last 7 days, THEN THE Kit_Candidatura_Page SHALL display a prompt offering the user to resume from the last completed step or start a new session
4. THE Draft_Session SHALL store: email, situation, experienceType, jobDescription, resume data, current step index, draftId, publicEditToken, createdAt timestamp, and updatedAt timestamp
5. WHEN the flow completes successfully (kit delivered), THE Draft_Session SHALL be cleared from localStorage
6. IF localStorage is unavailable or the write operation fails, THEN THE Kit_Candidatura_Page SHALL allow the user to continue the flow without persistence and without displaying an error
7. IF the user selects "start new session" on the resume prompt, THEN THE Kit_Candidatura_Page SHALL clear the existing Draft_Session from localStorage and begin the flow from the first step

### Requirement 13: API Integration

**User Story:** As a developer, I want the Kit Candidatura flow to use the existing Canvas API services, so that backend logic is reused without duplication.

#### Acceptance Criteria

1. WHEN the user proceeds to payment, THE Flow_Modal SHALL call the Canvas_API endpoint `POST /resumes/public/drafts` to create a draft, including an idempotency key of 16 to 128 characters in the request body
2. WHEN payment is confirmed, THE Flow_Modal SHALL call the Canvas_API endpoint `POST /resumes/public/{id}/finalize` to trigger generation, including an idempotency key of 16 to 128 characters and an intent value in the request body
3. WHEN finalization returns a non-terminal status, THE Flow_Modal SHALL poll the Canvas_API endpoint `GET /resumes/public/{id}/recovery` at 1-second intervals until the response contains a `generationStatus` of `COMPLETED` or `FAILED`
4. THE Flow_Modal SHALL include the `x-resume-edit-token` header, using the token returned from draft creation, in all subsequent calls to finalize, recovery, and draft-scoped endpoints
5. THE Flow_Modal SHALL persist the idempotency keys for draft creation and finalization in local state so that retries after transient failures reuse the same keys and prevent duplicate processing
6. THE Flow_Modal SHALL include the attribution snapshot object (containing firstTouch and lastTouch properties) serialized as a JSON string in the `attribution` field of the draft creation request
7. IF the recovery endpoint returns a `generationStatus` of `FAILED`, THEN THE Flow_Modal SHALL stop polling and display an error message indicating generation failure
8. IF a draft creation or finalization call fails with an HTTP error, THEN THE Flow_Modal SHALL display an error message indicating the failure reason and allow the user to retry using the same idempotency key

### Requirement 14: Branding and Styling

**User Story:** As a user, I want the Kit Candidatura flow to be visually consistent with the Applin brand, so that I recognize it as an Applin product.

#### Acceptance Criteria

1. THE Flow_Modal SHALL use the design system token `bg-brand` (resolving to CSS variable `--brand`, which maps to `--primary`) as the background color for all Continue action buttons
2. THE Flow_Modal SHALL use the design system token `bg-brand` as the fill color for the progress bar
3. THE Flow_Modal SHALL NOT use Omnilink blue (#1d71b8) in any element background, text color, border color, or SVG fill
4. THE Start_Section SHALL use the design system token `bg-brand` as the background color for the primary call-to-action button
5. THE Flow_Modal SHALL reference only Tailwind CSS utility classes that map to design tokens defined in the project `globals.css` `@theme inline` block and shadcn/ui primitives from the `components/ui` directory, without introducing custom inline styles or hardcoded color values
6. WHILE the user has dark theme active, THE Flow_Modal SHALL render all brand-colored elements using the dark-mode value of `--primary` instead of the light-mode value

### Requirement 15: Modal Close Confirmation

**User Story:** As a user, I want to be warned before accidentally closing the modal with unsaved progress, so that I do not lose my work.

#### Acceptance Criteria

1. WHEN the user attempts to close the Flow_Modal by clicking the close button, clicking the backdrop overlay, or pressing the Escape key, and the Draft_Session contains user-entered data in any step after Step 1, THE Flow_Modal SHALL display a confirmation prompt with a confirm-closure option and a cancel option
2. IF the user confirms closure on the confirmation prompt, THEN THE Flow_Modal SHALL close and persist the entire Draft_Session state (including all form field values and the current step index) to localStorage
3. IF the user cancels the closure prompt, THEN THE Flow_Modal SHALL dismiss the prompt and remain open at the current step with all form data intact
4. WHEN the user attempts to close the Flow_Modal and the Draft_Session contains no user-entered data beyond Step 1, THE Flow_Modal SHALL close immediately without displaying a confirmation prompt

### Requirement 16: Responsive Design

**User Story:** As a user on a mobile device, I want the Kit Candidatura flow to work seamlessly on small screens, so that I can complete the process from my phone.

#### Acceptance Criteria

1. IF the viewport width is less than 640px, THEN THE Flow_Modal SHALL render as a bottom sheet occupying 100dvh (dynamic viewport height)
2. IF the viewport width is 640px or wider, THEN THE Flow_Modal SHALL render as a vertically and horizontally centered dialog with a maximum width of 560px
3. IF the viewport width is less than 640px, THEN THE Start_Section SHALL use a single-column layout spanning the full available width
4. IF the viewport width is 640px or wider, THEN THE Start_Section SHALL use a single-column layout with a maximum width matching the Flow_Modal content area
5. THE Flow_Modal content area SHALL be scrollable independently while the header and footer remain fixed (sticky) and visible at all times
6. THE Flow_Modal SHALL NOT produce horizontal scrolling on any viewport width equal to or greater than 320px

### Requirement 17: Analytics Tracking

**User Story:** As a product manager, I want each step to be tracked via analytics events, so that I can monitor funnel conversion and identify drop-off points.

#### Acceptance Criteria

1. WHEN a step is rendered for the first time in the current session, THE Flow_Modal SHALL fire a `kit_candidatura_step_viewed` analytics event with the payload containing at minimum the step name, session ID, and page path, and SHALL NOT fire a duplicate event if the same step re-renders without the user having navigated away
2. WHEN the user clicks the Back button, THE Flow_Modal SHALL fire a `kit_candidatura_step_back_clicked` analytics event with the payload containing the current step name the user is navigating away from
3. WHEN the Canvas_API returns a successful generation response (draft status indicating completion), THE Flow_Modal SHALL fire a `kit_candidatura_completed` analytics event with the payload containing the draft ID and the resume ID
4. WHEN the Canvas_API returns a successful draft creation response, THE Flow_Modal SHALL fire a `kit_candidatura_draft_created` analytics event with the payload containing the draft ID and the resume ID
5. IF the analytics event dispatch fails, THEN THE Flow_Modal SHALL log the failure silently and SHALL NOT block or interrupt the user flow
