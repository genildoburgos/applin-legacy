# Implementation Plan: Landing Copy Repositioning

## Overview

Reposition the Applin main landing page (`/curriculo-com-ia`) from generic resume-AI messaging to an ATS-pain-driven narrative. Add new sections (Authority, Guarantees, DemoPreview, InlineCta, SocialCounter) with all copy centralized in config files. Channel-variant LPs remain untouched. Integrate dynamic pricing, rate-limiting handlers, session recovery UI, analytics instrumentation, and order polling fallbacks.

## Tasks

- [ ] 1. Extend config and static data structures
  - [ ] 1.1 Update `apps/front/src/components/landing/config.ts`
    - Import `MICRO_SAAS_PRICE_LABEL` from `@/lib/billing` (or equivalent package path)
    - Export `mainLandingHeroConfig` with headline, subtitle, ctaLabel, ctaHelper (Soft_Price_Anchor using price interpolation), subCta, secondaryLink
    - Export `mainLandingComoFuncionaSteps` array with 5 ATS-focused steps
    - Export `authorityBlockConfig` with heading, platforms array, supportingText, disclaimer
    - Export `guaranteesBlockConfig` with 3 dynamic guarantee items and support agent metadata ( Carol avatar `/images/support_assistant.jpg` + WhatsApp text )
    - Export `socialCounterConfig` with count (1999), fallbackCount, and format function
    - Add/update TypeScript interfaces: `ComoFuncionaStep`, `AuthorityBlockConfig`, `GuaranteeItem`, `GuaranteesBlockConfig`
    - _Requirements: 1.5, 1.7, 4.4, 5.3, 8.4, 9.1-9.4, 9.6, 20.1_
  - [ ] 1.2 Create `apps/front/src/components/landing/demoPreviewData.ts`
    - Define and export `DemoPreviewData` interface (profile, job, jobDescription, score, keywords, beforeAfter)
    - Export `demoPreviewData` constant with the Ana Martins administrative assistant example (including fictitious job, full JD text, before/after comparisons)
    - _Requirements: 6.2-6.7, 9.5, 14.3_

- [ ] 2. Create new UI components
  - [ ] 2.1 Create `apps/front/src/components/landing/SocialCounter.tsx`
    - Accept `count` and `fallback` props; display `"{count} currículos analisados"` using pt-BR locale formatting
    - Use Framer Motion `whileInView` for entrance animation
    - _Requirements: 5.1, 5.2, 5.4_
  - [ ] 2.2 Create `apps/front/src/components/landing/AuthorityBlockSection.tsx`
    - Render 2-column grid on desktop, 1-column on mobile
    - Left column: recruiter avatar `/images/hr_specialist_smiling.jpg` (using Next.js `<Image />` with CLS protection) and quote from Juliana Costa
    - Right column: Platform badges (Gupy, Workday, Greenhouse), supporting text, and legal disclaimer
    - _Requirements: 3.1-3.5, 9.3, 13.2_
  - [ ] 2.3 Create `apps/front/src/components/landing/GuaranteesBlockSection.tsx`
    - Render 3 guarantee cards (RefreshCw, Shield, CreditCard) with dynamic pricing
    - Footer row: Carol support avatar `/images/support_assistant.jpg` with online indicator dot and WhatsApp CTA link
    - _Requirements: 4.1-4.6, 9.4, 13.4_
  - [ ] 2.4 Create `apps/front/src/components/landing/DemoPreviewSection.tsx`
    - Render "Exemplo ilustrativo" badge, "Vaga analisada" card with details from `demoPreviewData`
    - Render ATS score gauge with Framer Motion animating from `score.before` (41) to `score.value` (84) in ≤2s
    - Render matched (green border/icon) and missing (red border/icon) keyword chips
    - Render before-after side-by-side comparison for the administrative sector
    - Render simulated blur lock with badge "Desbloqueie por {MICRO_SAAS_PRICE_LABEL}" matching canvas paywall
    - Fire `trackEvent('visualizou_demo_preview')` once when section enters viewport (IntersectionObserver)
    - Replaces `AnalysisPreviewSection` on main LP
    - _Requirements: 6.1-6.9, 12.6, 21.2_
  - [ ] 2.5 Create `apps/front/src/components/landing/InlineCta.tsx`
    - Render "Agora faça com seu currículo" CTA button
    - Navigate using `buildCanvasUrl()` (via `useUtmParams`) to preserve UTM tracking
    - Fire `trackEvent('clicou_cta_pos_demo')` when clicked
    - _Requirements: 7.1-7.4, 21.3, 21.5_
  - [ ] 2.6 Create `apps/front/src/components/shared/FloatingCanvasButton.tsx`
    - Replaces `FloatingFeedbackButton` in layout; hide on `/canvas`, `/admin`, `/pedido`, `/dashboard` via `usePathname`
    - Pill layout on bottom right: "Nota do Currículo 🔍" on desktop, search/sparkle icon on mobile
    - Navigate using `buildCanvasUrl()`
    - Ensure feedback paths are preserved in Footer/Help pages
    - _Requirements: 11.1-11.6_

- [ ] 3. Modify existing components
  - [ ] 3.1 Update `apps/front/src/components/landing/HeroSection.tsx`
    - Accept optional props: `title`, `subtitle`, `ctaLabel`, `ctaHelper`, `subCta`, `secondaryLink`
    - Primary CTA: Navigates using `buildCanvasUrl()`. Secondary "Ver exemplo" link: Targets `#demo-preview` and fires `trackEvent('clicou_ver_exemplo', { landingVersion })`
    - Desktop: Render successful candidate card `/images/successful_candidate.jpg` (Next.js `<Image />` with `priority` prop) with admin text: "A Ana otimizou seu currículo para Assistente Administrativo..."
    - Add fallbacks for missing images (render text card without broken image)
    - _Requirements: 1.1-1.7, 13.3, 13.6, 21.1_
  - [ ] 3.2 Update `apps/front/src/components/landing/ComoFuncionaSection.tsx`
    - Accept optional `steps?: ComoFuncionaStep[]` prop; fall back to 4-step array if omitted (variant safety)
    - Main LP: Pass `mainLandingComoFuncionaSteps` and render 5-column grid using a **static class map** (`gridColsMap`): `{ 3: "md:grid-cols-3", 4: "md:grid-cols-4", 5: "md:grid-cols-5" }`. NEVER use template literal interpolation like `` md:grid-cols-${steps.length} `` — Tailwind cannot extract dynamic class names
    - Render Centered Habit Loop reinforcement card below grid: "Crie o hábito da aprovação..." including fair-use: "Até 3 análises gratuitas por hora"
    - _Requirements: 2.1-2.7, 17.1, 17.2_
  - [ ] 3.3 Update `apps/front/src/components/shared/AnnouncementBanner.tsx`
    - Remove free-template mentions; update notice text to focus on "~2 min" test and compatibility score curiosity
    - Desktop: "🔍 Seu currículo passaria na triagem hoje?..." / Mobile: "🔍 Seu currículo passa na triagem?..."
    - Link using `buildCanvasUrl()`
    - _Requirements: 10.1-10.6, 18.2_
  - [ ] 3.4 Update `apps/front/src/components/landing/BeforeAfterComparison.tsx`
    - Replace marketing/sales bullets with administrative assistant examples (Requirements 12.5 table)
    - Display Score badges: Before card gets "34% (Baixa Aderência) 🔴", After card gets "89% (Alta Aderência) 🟢"
    - _Requirements: 12.1-12.5_
  - [ ] 3.5 Update `apps/front/src/components/curriculos/GuidedHeroForm.tsx`
    - Update textarea placeholder and append description helper tip
    - Update dropzone text to "PDF ou DOCX (Até 5MB)"
    - Render "Usar vaga de exemplo" link that pre-fills job description from `demoPreviewData.jobDescription`
    - _Requirements: 14.1-14.3, 15.1_
  - [ ] 3.6 Update `apps/front/src/components/canvas/CanvasFlow.tsx`
    - `handleFileChange`: Validate max file size 5MB and extension (`.pdf`, `.doc`, `.docx`). Reject file and reset state (`file` and `fileName` to `null`) showing error toast on failure
    - Initial Form View: Render habit loop tip box above email input and green timer badge ("⏱️ Leva cerca de 2 minutos") above title
    - Unlock View: Render dynamic investment copy below checkout CTA using `MICRO_SAAS_PRICE_LABEL`
    - API Rates & Timeouts:
      - Intercept HTTP 429: Show toast advising limit of 3 reviews/hour and WhatsApp fallback
      - Intercept >120s timeouts: Show recovery UI with retry button and WhatsApp help link
      - Intercept 401/403 (expired publicEditToken): Show clear expired session message and regenerator button
    - _Requirements: 15.2-15.4, 16.1, 17.3, 18.3, 18.4, 22.1-22.3_
  - [ ] 3.7 Update `apps/front/src/components/landing/PricingSection.tsx`
    - Update guarantees/investment copies to use dynamic `MICRO_SAAS_PRICE_LABEL` instead of hardcoded values
    - _Requirements: 16.2, 20.1_
  - [ ] 3.8 Update `apps/front/src/components/landing/Testimonials.tsx`
    - Update testimonials data/rendering to display candidate headshots (`photoUrl` in config) with fallback to initials
    - _Requirements: 13.5, 13.6_
  - [ ] 3.9 Update page routing and layouts
    - `apps/front/src/app/layout.tsx`: Replace `FloatingFeedbackButton` with `FloatingCanvasButton`
    - `apps/front/src/app/curriculo-com-ia/page.tsx`: Update SEO description and Open Graph tags to use `MICRO_SAAS_PRICE_LABEL` dynamically
    - `apps/front/src/app/page.tsx` (root route — same landing page at `applin.com.br`): Update SEO description, Open Graph, and Twitter tags to use `MICRO_SAAS_PRICE_LABEL` dynamically (currently hardcodes "R$ 9,90")
    - `apps/front/src/app/pedido/[orderId]/page.tsx` (or frontend order page): Add polling fallback; after 2 min pending show "Pagamento em análise..."; after 5 min show WhatsApp support link
    - _Requirements: 11.1, 20.3, 23.1-23.4_

- [ ] 4. Wire section composition in LandingPageClient.tsx
  - [ ] 4.1 Update `apps/front/src/app/curriculo-com-ia/LandingPageClient.tsx`
    - Replace `FloatingFeedbackButton` with `FloatingCanvasButton`
    - Import new config constants and section components
    - Bind JSON-LD `offers.price` to dynamic `MICRO_SAAS_PRICE`
    - Set section ordering: HeroSection → SocialCounter (bind to same count as Footer) → SocialProofBar → DorSection → ComoFuncionaSection (pass mainLandingComoFuncionaSteps) → AuthorityBlockSection → GuaranteesBlockSection → BeforeAfterComparison → DemoPreviewSection → InlineCta → MicroSaasValueSection...
    - Remove `PricingSection` and `AnalysisPreviewSection`
    - Fire cohort event `landing_sem_pricing_table` on page load
    - _Requirements: 1.1, 1.6, 3.1, 4.1, 5.1, 5.5, 6.1, 6.9, 7.1, 8.2, 19.1-19.4, 20.2, 21.4_

- [ ] 5. Testing and Validation
  - [ ]* 5.1 Write property test for social counter format consistency
    - **Property 1: Social counter format consistency**
    - Generate random positive integers and verify format function always produces `"{formatted_number} currículos analisados"` pattern
    - **Validates: Requirements 5.2**
  - [ ] 5.2 Write property test for channel variant registry immutability
    - **Property 2: Channel variant registry immutability**
    - Snapshot-compare all 12 entries in `landingPagesRegistry` against known baseline
    - Ensure no hero copy, section order, or content was modified
    - ⚠️ This test is MANDATORY (not optional) — it is the only automated safeguard against accidental regression on the 12 channel-variant LPs
    - **Validates: Requirements 8.1, 8.2, 8.3**
  - [ ]* 5.3 Write property test for price label consistency
    - **Property 3: Price label consistency**
    - Verify that all price-rendering configs and components match the dynamic label
    - **Validates: Requirements 20.1, 20.4**
  - [ ]* 5.4 Write property test for demo preview data completeness
    - **Property 4: Demo preview data completeness**
    - Validate structural invariants (non-empty fields, scores range 0-100, keywords presence)
    - **Validates: Requirements 6.2, 6.4, 6.5, 6.7**
  - [ ]* 5.5 Write unit tests for config data correctness
    - Assert `mainLandingHeroConfig`, `mainLandingComoFuncionaSteps`, `authorityBlockConfig`, `guaranteesBlockConfig` are correct
    - **Validates: Requirements 1.1–1.5, 2.1–2.6, 3.2–3.4, 4.2–4.4**
  - [ ]* 5.6 Write integration test for section ordering and navigation
    - Verify DOM order matches spec, "Ver exemplo" targets `#demo-preview`, and CTAs preserve UTMs
    - **Validates: Requirements 1.4, 1.6, 6.1, 7.2, 7.3, 21.5**

- [ ] 6. Final checkpoint
  - Ensure all compilation, linting, and tests pass successfully.

## Notes

- All copy is centralized in `config.ts` and `demoPreviewData.ts` — no hardcoded strings in JSX.
- Channel-variant LPs (`LpPageClient.tsx` + `landingPagesRegistry`) are never touched.
- Task 5.2 (registry immutability snapshot) is MANDATORY — all other test tasks marked with `*` are optional for faster MVP.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "3.8", "3.9"] },
    { "id": 3, "tasks": ["4.1"] },
    { "id": 4, "tasks": ["5.1", "5.2", "5.3", "5.4", "5.5", "5.6"] }
  ]
}
```
