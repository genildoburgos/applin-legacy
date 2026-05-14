# Implementation Plan: Template Showcase Improvements

## Overview

Redesign the `ModelosSection` carousel to show larger, more legible templates (1 on mobile, 2 on desktop) with framer-motion animations, create a dedicated `/modelos` page displaying all templates in a responsive grid, and add a footer navigation link.

## Tasks

- [x] 1. Create `useMediaQuery` hook
  - [x] 1.1 Create `apps/front/src/hooks/useMediaQuery.ts`
    - Implement a hook that accepts a CSS media query string and returns a boolean
    - Use `window.matchMedia` with an event listener for changes
    - Return `false` during SSR (safe mobile-first default)
    - Clean up listener on unmount
    - _Requirements: 1.1, 1.2_

- [x] 2. Redesign `ModelosSection` component
  - [x] 2.1 Refactor `ModelosSection` to use responsive visible count
    - Import and use `useMediaQuery("(min-width: 768px)")` to determine `visibleCount` (1 or 2)
    - Change grid from `grid-cols-3` to `grid-cols-1 md:grid-cols-2`
    - Update `visibleModels` computation to use dynamic `visibleCount`
    - Keep existing heading, subtitle, and CTA button unchanged
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 3.1, 3.2, 3.3, 3.4_

  - [x] 2.2 Implement page-based navigation logic
    - Change `goNext` to advance by `visibleCount` instead of 1: `(startIndex + visibleCount) % total`
    - Change `goPrev` to retreat by `visibleCount`: `(startIndex - visibleCount + total) % total`
    - Update dot indicators to represent page groups: `Math.ceil(total / visibleCount)` dots
    - Clicking dot `i` sets `startIndex = i * visibleCount`
    - _Requirements: 2.1, 2.2, 2.3, 2.5_

  - [x] 2.3 Add framer-motion animated transitions
    - Wrap the template grid in `AnimatePresence mode="wait"`
    - Use `motion.div` with `key={startIndex}` for the grid container
    - Set `initial={{ opacity: 0, x: 40 }}`, `animate={{ opacity: 1, x: 0 }}`, `exit={{ opacity: 0, x: -40 }}`
    - Use `duration: 0.3` with `ease` easing
    - _Requirements: 2.4_

- [x] 3. Checkpoint
  - Ensure the ModelosSection renders correctly with the new layout and navigation. Ask the user if questions arise.

- [x] 4. Create `/modelos` page
  - [x] 4.1 Create `apps/front/src/app/modelos/page.tsx`
    - Server component (no "use client") following the `termos/page.tsx` pattern
    - Export `metadata` with title "Modelos de Currículo | Applin" and relevant description
    - Render `RootHeader` at top, `Footer` at bottom, `<main>` wrapping content
    - Add a heading and introductory text explaining the available templates
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 6.2_

  - [x] 4.2 Implement template grid on `/modelos` page
    - Import `TEMPLATE_REGISTRY` and render all templates in a responsive grid
    - Grid: `grid-cols-1 md:grid-cols-2` (single column mobile, 2 columns desktop)
    - Use `largePath` with `next/image` (width 800, height 1131 for A4 ratio)
    - Display `displayName`, `description`, and `tags` (as small badge/chip elements) for each template
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 8.2, 8.4_

  - [x] 4.3 Add CTA button to `/modelos` page
    - Add a CTA button linking to `/cadastro` below the template grid
    - Use the same `Button` component with `variant="brand"` and `size="lg"` as in ModelosSection
    - _Requirements: 6.1_

- [x] 5. Add "Modelos" link to Footer
  - [x] 5.1 Update `apps/front/src/components/layout/Footer.tsx`
    - Add a `<li>` with `<Link href="/modelos">Modelos</Link>` to the Produto section
    - Place it after "Criar Conta" in the existing list
    - Use identical styling: `className="transition-colors duration-300 hover:text-primary"`
    - _Requirements: 7.1, 7.2, 7.3_

- [x] 6. Final checkpoint
  - Ensure all components render correctly, navigation works, and the `/modelos` page is accessible. Ask the user if questions arise.

## Notes

- No property-based tests included — this is a purely presentational feature with simple carousel logic
- All data comes from the existing `TEMPLATE_REGISTRY` — no new images or registry changes needed
- `framer-motion` is already installed in the project (`^12.38.0`)
- The `useMediaQuery` hook returns `false` on SSR to avoid hydration mismatches (mobile-first)
- Each task references specific requirements for traceability
