# Implementation Plan: Landing Copy Repositioning

## Overview

Reposition the Applin main landing page (`/curriculo-com-ia`) from generic resume-AI messaging to an ATS-pain-driven narrative. Add new sections (Authority, Guarantees, DemoPreview, InlineCta, SocialCounter) with all copy centralized in config files. Channel-variant LPs remain untouched.

## Tasks

- [ ] 1. Extend config.ts with new copy constants and interfaces
  - [ ] 1.1 Add hero config, ComoFunciona steps, authority block, guarantees block, and social counter config to `apps/front/src/components/landing/config.ts`
    - Export `mainLandingHeroConfig` with headline, subtitle, ctaLabel, ctaHelper, secondaryLink
    - Export `comoFuncionaSteps` array with 5 ATS-focused steps (replace hardcoded 4-step array)
    - Export `authorityBlockConfig` with heading, platforms array, supportingText
    - Export `guaranteesBlockConfig` with 3 guarantee items (icon + text)
    - Export `socialCounterConfig` with fallbackCount and format function
    - Add TypeScript interfaces: `ComoFuncionaStep`, `AuthorityBlockConfig`, `GuaranteeItem`, `GuaranteesBlockConfig`
    - _Requirements: 9.1, 9.2, 9.3, 9.4_

  - [ ] 1.2 Create `apps/front/src/components/landing/demoPreviewData.ts` with static demo data
    - Define and export `DemoPreviewData` interface (profile, score, keywords, beforeAfter)
    - Export `demoPreviewData` constant with the Ana Martins administrative assistant example
    - _Requirements: 9.5, 6.2, 6.6_

- [ ] 2. Create new UI components
  - [ ] 2.1 Create `apps/front/src/components/landing/SocialCounter.tsx`
    - Accept `count` and `fallback` props
    - Display `"{count} currículos analisados"` using pt-BR locale formatting
    - Fallback to static value when count is null/undefined
    - Use Framer Motion `whileInView` for entrance animation (match existing pattern)
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

  - [ ] 2.2 Create `apps/front/src/components/landing/AuthorityBlockSection.tsx`
    - Import config from `authorityBlockConfig`
    - Render centered heading, horizontal row of platform badges, and supporting text
    - Responsive: horizontal on desktop, stack on mobile
    - _Requirements: 3.1, 3.2, 3.3, 3.4_

  - [ ] 2.3 Create `apps/front/src/components/landing/GuaranteesBlockSection.tsx`
    - Import config from `guaranteesBlockConfig`
    - Render 3 guarantee cards with Lucide icons + text
    - Responsive: horizontal row (desktop), vertical stack (mobile)
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5_

  - [ ] 2.4 Create `apps/front/src/components/landing/DemoPreviewSection.tsx`
    - Import static data from `demoPreviewData.ts`
    - Render profile card, ATS score gauge, keyword chips (matched/missing), before/after diff
    - Set `id="demo-preview"` for scroll targeting
    - Zero API calls — purely static render
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_

  - [ ] 2.5 Create `apps/front/src/components/landing/InlineCta.tsx`
    - Accept `text` and `href` props
    - Render prominent CTA button with "Agora faça com seu currículo" text
    - Link to `/canvas`
    - Remain visible after display without user interaction
    - _Requirements: 7.1, 7.2, 7.3, 7.4_

- [ ] 3. Modify existing components
  - [ ] 3.1 Update `apps/front/src/components/landing/HeroSection.tsx` to accept new props
    - Add optional props: `ctaLabel`, `secondaryLink` (object with `label` and `href`)
    - Render `ctaLabel` on primary CTA button (default unchanged for channel variants)
    - Render secondary "Ver exemplo" link when `secondaryLink` is provided
    - Ensure primary CTA navigates to `/canvas`
    - Keep existing default values so channel variants remain unaffected
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 8.1_

  - [ ] 3.2 Update `apps/front/src/components/landing/ComoFuncionaSection.tsx` to read steps from config
    - Remove hardcoded `steps` array
    - Import `comoFuncionaSteps` from `config.ts`
    - Change grid from `md:grid-cols-4` to `md:grid-cols-5` to accommodate 5 steps
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

- [ ] 4. Wire new section ordering in LandingPageClient.tsx
  - [ ] 4.1 Update `apps/front/src/app/curriculo-com-ia/LandingPageClient.tsx` with new section composition
    - Import new components: SocialCounter, AuthorityBlockSection, GuaranteesBlockSection, DemoPreviewSection, InlineCta
    - Import `mainLandingHeroConfig` and `socialCounterConfig` from config
    - Pass hero config props to HeroSection (title, subtitle, ctaLabel, ctaHelper, secondaryLink)
    - Place SocialCounter after HeroSection
    - Place AuthorityBlockSection after ComoFuncionaSection
    - Place GuaranteesBlockSection after AuthorityBlockSection
    - Place DemoPreviewSection after BeforeAfterComparison
    - Place InlineCta after DemoPreviewSection
    - Ensure `scroll-smooth` behavior is enabled on the page
    - _Requirements: 1.1, 1.6, 3.1, 4.1, 5.1, 6.1, 7.1, 8.2_

- [ ] 5. Checkpoint — Ensure all components render correctly
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Testing and validation
  - [ ]* 6.1 Write property test for social counter format consistency
    - **Property 1: Social counter format consistency**
    - Generate random positive integers and verify format function always produces `"{formatted_number} currículos analisados"` pattern
    - **Validates: Requirements 5.2**

  - [ ]* 6.2 Write property test for channel variant registry immutability
    - **Property 2: Channel variant registry immutability**
    - Snapshot-compare all 12 entries in `landingPagesRegistry` against known baseline
    - Ensure no hero copy, section order, or content was modified
    - **Validates: Requirements 8.1, 8.2, 8.3**

  - [ ]* 6.3 Write property test for demo preview data completeness
    - **Property 3: Demo preview data completeness**
    - Validate structural invariants: non-empty `profile.role`, `score.value` between 0-100, at least one item in `keywords.matched` and `keywords.missing`, at least one `beforeAfter` entry with non-empty strings
    - **Validates: Requirements 6.2, 6.3, 6.4, 6.5**

  - [ ]* 6.4 Write unit tests for config data correctness
    - Assert `mainLandingHeroConfig` contains exact headline, subtitle, CTA label, and helper text
    - Assert `comoFuncionaSteps` has length 5 with correct titles/descriptions
    - Assert `authorityBlockConfig` has ≥3 platforms including Gupy, Workday, Greenhouse
    - Assert `guaranteesBlockConfig` has 3 items with exact text
    - **Validates: Requirements 1.1–1.5, 2.1–2.6, 3.2–3.4, 4.2–4.4**

  - [ ]* 6.5 Write integration test for section ordering and navigation
    - Render `LandingPageClient` and verify DOM order: Authority after ComoFunciona, Guarantees after Authority, DemoPreview after BeforeAfter
    - Verify "Ver exemplo" link targets `#demo-preview` anchor
    - Verify primary CTA links to `/canvas`
    - Verify InlineCta text is "Agora faça com seu currículo"
    - **Validates: Requirements 1.4, 1.6, 6.1, 7.2, 7.3**

- [ ] 7. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- All copy is centralized in `config.ts` and `demoPreviewData.ts` — no hardcoded strings in JSX
- Channel-variant LPs (`LpPageClient.tsx` + `landingPagesRegistry`) are never touched
- The `ComoFuncionaSection` change is safe for channel variants because they use their own `LpSection` enum and don't import `ComoFuncionaSection` directly
- Property tests validate universal correctness properties from the design document
- Unit/integration tests validate specific examples and edge cases

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "2.4", "2.5", "3.1", "3.2"] },
    { "id": 2, "tasks": ["4.1"] },
    { "id": 3, "tasks": ["6.1", "6.2", "6.3", "6.4", "6.5"] }
  ]
}
```
