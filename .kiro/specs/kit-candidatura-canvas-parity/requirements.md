# Requirements Document

## Introduction

This specification promotes incremental improvements to the Kit Candidatura flow by reusing proven visual and functional resources already available in the Canvas flow. The goal is to achieve conversion parity with Canvas without rebuilding Kit Candidatura — only importing and adapting existing components within the current modal-based step architecture.

Improvements are prioritized by conversion impact: checkout/plans social proof → real PDF preview → generation UX → secondary enhancements.

## Glossary

- **Kit_Candidatura_Modal**: The step-by-step modal dialog that guides users through the Kit Candidatura purchase flow, managed by Zustand store and StepNavigation fixed footer
- **PlansStep**: The checkout/pricing step inside Kit_Candidatura_Modal where users select a plan and initiate payment
- **ResumeStep**: The step inside Kit_Candidatura_Modal where users upload or paste their resume
- **ConclusionStep**: The step inside Kit_Candidatura_Modal that displays generation progress and final result status
- **PdfPagePreview**: An existing Canvas component (`@/components/canvas/PdfPagePreview`) that renders the first page of a PDF file via pdf.js onto a canvas element in A4 format
- **GeneratingSteps**: An existing Canvas component (`@/components/canvas/GeneratingSteps`) that uses Framer Motion animations, elapsed timer, and contextual tips during generation
- **CanvasPreGenerationOffer**: An existing Canvas wizard component that includes Product Hunt badge, testimonial carousel, animated ATS marquee, and bold CTA
- **Testimonials_Config**: The static testimonials array from `@/config/landing-config.ts` used by CanvasPreGenerationOffer
- **IntegratedCheckoutSheet**: The existing billing checkout sheet component that opens Mercado Pago integrated payment
- **StepNavigation**: The shared footer component providing "Continue" and "Back" buttons in Kit_Candidatura_Modal
- **Checkout_Tracking_State**: A UI state representing the current phase of the checkout/payment lifecycle (creating, waiting, popup_blocked, processing, error, expired)
- **Elapsed_Timer**: A timer that tracks seconds since generation started and triggers contextual delay messages

## Requirements

### Requirement 1: Testimonial carousel in PlansStep

**User Story:** As a user considering purchase, I want to see real testimonials from other users, so that I feel confident about the product quality.

#### Acceptance Criteria

1. WHEN PlansStep renders, THE PlansStep SHALL display a testimonial carousel below the plan cards using the `testimonials` array exported from `@/config/landing-config.ts`
2. THE PlansStep SHALL display the testimonial text, author name, context field, and author photo for each testimonial entry; IF the testimonial entry has no `imageSrc` or `photoUrl` value, THEN THE PlansStep SHALL display the `initials` field rendered inside a circular placeholder instead of a photo
3. WHEN the carousel has been visible for 6 seconds without user interaction, THE PlansStep SHALL auto-rotate to the next testimonial; IF the current testimonial is the last in the array, THEN THE PlansStep SHALL rotate back to the first testimonial
4. WHEN the user clicks a navigation arrow or indicator dot, THE PlansStep SHALL display the corresponding testimonial immediately and reset the 6-second auto-rotation timer
5. THE PlansStep SHALL display five filled Star icons from lucide-react above the testimonial text for every testimonial shown
6. THE PlansStep SHALL render navigation dots matching the count of testimonials in the array, highlighting the active dot with the `brand` color token

### Requirement 2: Product Hunt badge and candidate metrics in PlansStep

**User Story:** As a user evaluating a purchase, I want to see social proof metrics, so that I feel reassured about the product credibility.

#### Acceptance Criteria

1. WHEN PlansStep renders, THE PlansStep SHALL display the Product Hunt logo as an inline SVG element, followed by the text label "Product Hunt", followed by five filled star icons, followed by the text "5.0", all within a single horizontal row
2. WHEN PlansStep renders, THE PlansStep SHALL display the text "+1.800 currículos gerados" as a social proof counter, positioned adjacent to the Product Hunt badge within the same horizontal row on viewports 640px or wider, or stacked below it on narrower viewports
3. THE PlansStep SHALL position the social proof metrics section vertically between the plan cards grid and the ATS platforms compatibility section in the DOM order
4. THE PlansStep SHALL render the Product Hunt logo SVG at a maximum height of 16px and the star icons at a maximum height of 12px each, ensuring the social proof row does not exceed a single line of content height on viewports 640px or wider

### Requirement 3: Animated ATS platforms marquee in PlansStep

**User Story:** As a user, I want to see that generated resumes are compatible with major ATS platforms, so that I trust the product works for my job applications.

#### Acceptance Criteria

1. WHEN PlansStep renders, THE PlansStep SHALL display a horizontally scrolling marquee of ATS platform names (Gupy, LinkedIn, InfoJobs, Catho, Indeed, Vagas.com, and Sólides) that scrolls continuously from right to left, with the platform list duplicated in the DOM so the animation loops seamlessly without visible gaps
2. THE PlansStep SHALL apply a 40px (w-10) edge fade gradient on both the left and right sides of the marquee container using CSS pseudo-elements that transition from the background color to transparent, and the container SHALL use overflow hidden to prevent horizontal scrolling of the page
3. THE PlansStep SHALL use a CSS @keyframes animation that translates the content from 0% to -50% horizontally, with linear timing function, infinite iteration count, and a duration of 25 seconds

### Requirement 4: Bold CTA with plan name and price in PlansStep

**User Story:** As a user ready to buy, I want the payment button to clearly state what I am purchasing and for how much, so that I proceed confidently.

#### Acceptance Criteria

1. WHEN the "Currículo Pro" plan is selected, THE PlansStep SHALL display the CTA button text as "DESBLOQUEAR CURRÍCULO PRO · [PRICE]" where [PRICE] is the formatted value returned by `formatPlanPrice('CURRICULUM_PRO', region, lang)` from `@/lib/billing.ts`, rendered in uppercase with font-weight bold and minimum height of 3.2rem
2. WHEN the "Candidatura para a Vaga" plan is selected, THE PlansStep SHALL display the CTA button text as "DESBLOQUEAR CANDIDATURA · [PRICE]" where [PRICE] is the formatted value returned by `formatPlanPrice('APPLICATION_KIT', region, lang)` from `@/lib/billing.ts`, rendered in uppercase with font-weight bold
3. WHEN the "Candidatura + Entrevista" plan is selected, THE PlansStep SHALL display the CTA button text as "DESBLOQUEAR CANDIDATURA + ENTREVISTA · [PRICE]" where [PRICE] is the formatted value returned by `formatPlanPrice('INTERVIEW_KIT', region, lang)` from `@/lib/billing.ts`, rendered in uppercase with font-weight bold
4. WHEN the payment process is loading, THE PlansStep SHALL replace the CTA button text with a circular spinning indicator followed by the text "Otimizando..." and SHALL disable the button to prevent duplicate submissions
5. THE PlansStep SHALL render the CTA button using Button variant "brand" with shadow (`shadow-lg shadow-brand/20`), letter-spacing `tracking-[0.1em]`, and `rounded-xl` border-radius, matching the CanvasPreGenerationOffer CTA styling

### Requirement 5: Real PDF preview in ResumeStep

**User Story:** As a user who uploaded a resume, I want to see a visual preview of the actual PDF content, so that I can confirm I uploaded the correct file.

#### Acceptance Criteria

1. WHEN a PDF file is uploaded successfully in ResumeStep, THE ResumeStep SHALL render the PdfPagePreview component inside the collapsible preview area displaying the first page of the uploaded file within a maximum width of 280px and A4 aspect ratio
2. WHEN the uploaded file is an image (JPEG or PNG), THE ResumeStep SHALL render an img element showing the image preview inside the collapsible area, scaled to fit within a maximum width of 280px while preserving the original aspect ratio
3. IF PdfPagePreview fails to render the PDF (onError callback is invoked), THEN THE ResumeStep SHALL fall back to displaying the FileText icon with the text "Documento PDF" and "Pronto para processamento" in the same collapsible preview area
4. WHEN a DOCX file is uploaded, THE ResumeStep SHALL display the FileText icon with "Documento Word" and "Pronto para processamento" in the collapsible preview area without attempting PDF.js rendering
5. WHEN a file is uploaded and the collapsible preview area is expanded, THE ResumeStep SHALL display a loading indicator while PdfPagePreview is rendering, and replace it with the rendered first page once rendering completes within 10 seconds

### Requirement 6: Framer Motion animations in ConclusionStep

**User Story:** As a user waiting for generation, I want smooth polished animations, so that the wait feels professional and engaging.

#### Acceptance Criteria

1. WHEN ConclusionStep displays the generating state, THE ConclusionStep SHALL render the spinner rings as Framer Motion `motion.div` elements with a continuous 360° rotation animation completing one full cycle every 1.5 seconds and repeating infinitely
2. WHEN the current step label changes, THE ConclusionStep SHALL animate the outgoing label out and the incoming label in using Framer Motion `initial`/`animate` props with a fade (opacity 0 to 1) and a vertical slide of 8px, each lasting 300ms
3. WHEN a step is marked as completed, THE ConclusionStep SHALL animate the checkmark appearance using a Framer Motion spring transition with a duration no longer than 500ms to settle
4. WHEN each step item renders, THE ConclusionStep SHALL stagger its entry animation with a delay of 100ms multiplied by the item's zero-based index
5. WHEN the progress bar percentage value updates, THE ConclusionStep SHALL animate the progress bar width to the new value using Framer Motion with an easeOut transition lasting 400ms
6. THE ConclusionStep SHALL apply all motion animations using only `transform` and `opacity` properties so that no animated element causes a layout shift of surrounding content within the modal

### Requirement 7: Elapsed timer with delay detection in ConclusionStep

**User Story:** As a user waiting for generation, I want to know how long the process is taking, so that I understand whether the wait is normal.

#### Acceptance Criteria

1. WHEN the ConclusionStep generationStatus transitions to "queued", "processing", or "idle", THE ConclusionStep SHALL start an elapsed seconds counter from 0, incrementing by 1 every 1000 milliseconds
2. WHILE the elapsed timer is greater than 50 seconds and generationStatus remains "queued", "processing", or "idle", THE ConclusionStep SHALL display a message indicating the process is taking longer than usual in place of the standard progress message
3. WHILE the elapsed timer is less than or equal to 50 seconds and generationStatus remains "queued", "processing", or "idle", THE ConclusionStep SHALL display a standard progress message indicating the generation may take a few seconds
4. WHEN the generationStatus transitions to "completed", "failed", or "timeout", THE ConclusionStep SHALL stop the elapsed seconds counter and clear the timer interval
5. WHEN the ConclusionStep unmounts while the timer is active, THE ConclusionStep SHALL clear the timer interval to prevent memory leaks

### Requirement 8: Contextual tips with distinct icons in ConclusionStep

**User Story:** As a user waiting for generation, I want to see helpful tips with clear icons, so that I stay engaged and informed.

#### Acceptance Criteria

1. WHILE the generation status is queued, processing, or idle, THE ConclusionStep SHALL display a tips card containing exactly three tip entries arranged vertically with visible separators between them
2. WHILE the generation status is queued, processing, or idle, THE ConclusionStep SHALL render the Clock3 icon from lucide-react at 16×16 pixels with the brand color for the first tip, which communicates a time estimate or page-retention warning
3. WHILE the generation status is queued, processing, or idle, THE ConclusionStep SHALL render the PencilLine icon from lucide-react at 16×16 pixels with the brand color for the second tip, which communicates information about delivery or customization quality
4. WHILE the generation status is queued, processing, or idle, THE ConclusionStep SHALL render the Lightbulb icon from lucide-react at 16×16 pixels with the brand color for the third tip, which communicates a resume completeness or optimization insight
5. IF the generation status transitions to completed, failed, or timeout, THEN THE ConclusionStep SHALL hide the tips card and display the corresponding status message instead

### Requirement 9: Checkout tracking states after payment initiation

**User Story:** As a user who initiated payment, I want clear feedback about the checkout status, so that I know what is happening with my order.

#### Acceptance Criteria

1. WHEN the system is creating the checkout after the user initiates payment, THE PlansStep SHALL display a "creating" state with a spinning loading indicator and text indicating the payment is being prepared
2. WHEN the checkout is created and the payment sheet is open awaiting user action, THE PlansStep SHALL set the checkout tracking state to "waiting" in the Zustand store and display a message indicating the system is waiting for payment confirmation
3. IF the payment popup is blocked by the browser, THEN THE PlansStep SHALL display a message instructing the user to allow popups in their browser settings and a retry button that re-attempts to open the payment window
4. WHEN a payment is being processed after user confirmation, THE PlansStep SHALL display a "processing" state with text indicating the payment is being confirmed
5. IF the checkout encounters an error, THEN THE PlansStep SHALL display the error message returned by the billing service with a retry button that re-initiates the checkout creation flow from the beginning
6. IF the checkout session expires as reported by the billing polling response, THEN THE PlansStep SHALL display a message indicating the session has expired and a button that resets the checkout tracking state to idle and allows the user to initiate a new checkout
7. WHEN the billing polling response indicates payment is approved and the order product status is ready, THE PlansStep SHALL navigate the user to the order status page at /pedido/{orderId}

### Requirement 10: Extended feature list per plan in PlansStep

**User Story:** As a user comparing plans, I want to see detailed features for each option, so that I understand the value difference between plans.

#### Acceptance Criteria

1. THE PlansStep SHALL display the following feature items for the "Currículo Pro" plan: "Currículo profissional revisado e organizado com IA", "3 modelos profissionais compatíveis com ATS", "PDF + DOCX editável", and "Edição e histórico salvos no app" (exactly 4 items)
2. THE PlansStep SHALL display the following feature items for the "Candidatura para a Vaga" plan: "Currículo adaptado especificamente para a vaga escolhida", "Relatório de compatibilidade e palavras-chave", "Carta de apresentação personalizada", "Mensagens para WhatsApp e e-mail do recrutador", "Pontos fortes e pontos que merecem atenção na vaga", and a reference indicating inclusion of all Currículo Pro features (at least 6 items total)
3. THE PlansStep SHALL display the following feature items for the "Candidatura + Entrevista" plan: "Perguntas prováveis e respostas sugeridas", "Roteiro de apresentação de 30s e 60s", "Pontos fortes e possíveis objeções a antecipar", and a reference indicating inclusion of all Candidatura features (at least 4 items total)
4. THE PlansStep SHALL render each feature item as a Check icon followed by the feature text, and SHALL read the feature data from a configuration constant defined outside the component rather than inline literals
5. WHEN a plan card is selected on viewports narrower than 640px, THE PlansStep SHALL display the feature list for the selected plan and hide feature lists for non-selected plans

### Requirement 11: Reuse existing Canvas components via import

**User Story:** As a developer, I want to reuse existing Canvas components in Kit Candidatura, so that code is not duplicated and maintenance remains centralized.

#### Acceptance Criteria

1. THE Kit_Candidatura_Modal SHALL import PdfPagePreview from `@/components/canvas/PdfPagePreview` using its exported default function and passing the required props (`file: File`, `onError: () => void`), and no file containing a duplicate definition of PdfPagePreview SHALL exist within the Kit Candidatura feature directory
2. THE ConclusionStep SHALL import GeneratingSteps from `@/components/canvas/GeneratingSteps` and render it by passing the `elapsedSeconds` prop, and no file containing a duplicate definition of the GeneratingSteps component or its internal step-progress animation logic SHALL exist within the Kit Candidatura feature directory
3. THE PlansStep SHALL import the `testimonials` array from `@/config/landing-config` and render items from that imported reference, and no separate array duplicating the same testimonial entries SHALL exist within the Kit Candidatura feature directory
4. THE Kit_Candidatura_Modal SHALL continue to use its existing Zustand store for state management, its existing ordered-step navigation flow, and its existing StepNavigation fixed footer component, and none of these modules SHALL be replaced, removed, or re-implemented as part of the import changes
5. WHEN the Kit Candidatura module imports PdfPagePreview, GeneratingSteps, or testimonials data, THE project SHALL compile without TypeScript errors and all existing unit tests in both the Canvas and Kit Candidatura modules SHALL continue to pass

### Requirement 12: Styling and dependency constraints

**User Story:** As a developer, I want consistent styling and zero new dependencies, so that the project remains maintainable and performant.

#### Acceptance Criteria

1. THE Kit_Candidatura_Modal SHALL use only Tailwind CSS design tokens for all color-related utilities (background, text, border, ring, shadow), including brand tokens (bg-brand, text-brand, border-brand and their opacity modifiers such as bg-brand/10) and semantic tokens (bg-background, text-foreground, text-muted-foreground, border-border, bg-card, bg-muted), with zero hardcoded color values defined as hex codes, rgb/rgba/hsl/hsla functions, named CSS colors, or CSS custom properties in className strings or inline style attributes
2. THE Kit_Candidatura_Modal SHALL use only icons imported from the lucide-react package, with no inline SVG elements used as icons and no icon assets from other sources
3. THE Kit_Candidatura_Modal SHALL not introduce any npm dependency that is not already listed in apps/front/package.json at the time of implementation, meaning no additions to the dependencies or devDependencies fields are permitted
4. THE Kit_Candidatura_Modal SHALL not use TypeScript `any` type — including explicit `any` annotations, type assertions to `any`, and `as any` casts — in new or modified code
