# Implementation Plan: SEO Media Portal Foundation

## Overview

Transform the `apps/front-seo` home page from a commercial SaaS landing into an editorial media portal. Implementation follows the design's migration path: CSS variables first (non-breaking), then new components, then layout/page replacements, then article cleanup, then metadata/structured data, and finally smoke tests.

## Tasks

- [ ] 1. Add editorial CSS variables and utility library
  - [ ] 1.1 Add editorial CSS variables to globals.css
    - Append the `.editorial` scoped block to `src/app/globals.css` with all editorial design tokens: `--editorial-bg`, `--editorial-surface`, `--editorial-header`, `--editorial-text-on-header`, `--editorial-cta-bg`, `--editorial-cta-text`, `--editorial-border`, `--editorial-radius`
    - Ensure no existing `:root` or `[data-theme="obsidian"]` variables are overwritten
    - _Requirements: 7.1, 7.3, 7.4, 7.5_

  - [ ] 1.2 Create WCAG contrast utility (`src/lib/editorial/contrast.ts`)
    - Implement `relativeLuminance(hex: string): number` using sRGB linearization
    - Implement `contrastRatio(color1: string, color2: string): number` using WCAG 2.1 formula
    - Implement `meetsWCAG_AA(textColor: string, bgColor: string, isLargeText?: boolean): boolean`
    - Export all functions for use in property tests and component logic
    - _Requirements: 7.2, 1.8, 2.6_

  - [ ]* 1.3 Write property test for WCAG AA contrast compliance
    - **Property 1: WCAG AA Contrast Compliance**
    - **Validates: Requirements 1.8, 2.6, 6.4, 7.2**
    - Use fast-check to generate arbitrary hex color pairs and verify the contrast formula is symmetric and returns correct ratio
    - Also test all defined editorial palette pairs meet 4.5:1 minimum

  - [ ]* 1.4 Write property test for CSS variable coexistence
    - **Property 7: CSS Variable Coexistence**
    - **Validates: Requirements 7.5**
    - Verify that editorial-scoped variables under `.editorial` do not collide with existing `:root` variable names

- [ ] 2. Create navigation config and utility functions
  - [ ] 2.1 Create editorial navigation config (`src/components/editorial/editorial-nav-config.ts`)
    - Define `NavItem` interface with `label`, `href`, `anchor?` fields
    - Export `EDITORIAL_NAV_ITEMS` constant array with: Início, Currículo, Carreira, Emprego, Profissões, Mercado de trabalho
    - _Requirements: 8.1_

  - [ ] 2.2 Create navigation anchor resolution utility (`src/lib/editorial/resolveNavHref.ts`)
    - Implement `resolveEditorialNavHref(navHref: string, currentPathname: string): string`
    - On home (`/`): return anchor as-is
    - On any other page: prefix with `/` to redirect to home with anchor
    - _Requirements: 8.5_

  - [ ]* 2.3 Write property test for navigation anchor resolution
    - **Property 5: Navigation Anchor Resolution**
    - **Validates: Requirements 8.5**
    - Use fast-check to generate arbitrary pathnames and anchor hrefs; verify correct resolution behavior

- [ ] 3. Create home data transformation layer
  - [ ] 3.1 Create home data service (`src/lib/editorial/homeData.ts`)
    - Define `HomeEditorialData` interface with `featured`, `secondary`, `recent`, `byTheme`, `editorPicks`
    - Define `CLUSTER_TO_SECTION` mapping constant (mapping blog clusters to editorial section anchors)
    - Implement `buildHomeEditorialData(articles: readonly BlogRegistryPost[]): HomeEditorialData`
    - Algorithm: filter published pt-BR → sort by updatedAt desc → select featured (priority-A or pillar fallback) → secondary (next 3) → recent (first 8) → group by theme via CLUSTER_TO_SECTION (max 6 per bucket) → editor picks (priority-A, max 4)
    - _Requirements: 3.2, 3.3_

  - [ ]* 3.2 Write property test for home data transformation
    - **Property 4: Home Section Data Transformation Preserves Articles**
    - **Validates: Requirements 3.3**
    - Use fast-check to generate arrays of blog posts; verify featured exists in input, secondary distinct from featured, byTheme articles map correctly via CLUSTER_TO_SECTION

- [ ] 4. Create search logic
  - [ ] 4.1 Create search articles utility (`src/lib/editorial/searchArticles.ts`)
    - Define `SearchResult` interface with `article` and `matchField`
    - Implement `searchArticles(articles, query, locale?)` pure function
    - Algorithm: return empty if query < 2 chars → normalize (lowercase + strip diacritics via NFD) → filter by locale (default pt-BR) → match against title/description/excerpt/category → return first 20 results with matchField indicator
    - _Requirements: 4.2, 4.5_

  - [ ]* 4.2 Write property test for search filtering correctness
    - **Property 3: Search Filtering Correctness**
    - **Validates: Requirements 4.2**
    - Use fast-check to generate arbitrary queries and article sets; verify every result contains normalized query in at least one field, and no non-matching article appears in results

- [ ] 5. Checkpoint — Core logic complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Create editorial header components
  - [ ] 6.1 Create `useActiveSectionObserver` hook (`src/hooks/useActiveSectionObserver.ts`)
    - Implement IntersectionObserver-based hook that tracks which editorial section is in view
    - Accept `sectionIds: string[]` and options (threshold, rootMargin)
    - Return the ID of the topmost intersecting section, or null
    - Cleanup observer on unmount
    - _Requirements: 8.4_

  - [ ]* 6.2 Write property test for active section detection
    - **Property 6: Active Section Detection**
    - **Validates: Requirements 8.4**
    - Extract the "pick topmost visible" logic into a pure helper; use fast-check to generate arbitrary visibility maps and verify correct selection

  - [ ] 6.3 Create `EditorialNav` component (`src/components/editorial/EditorialNav.tsx`)
    - Accept `items`, `activeSection`, `orientation`, `onItemClick` props
    - Render nav links with active highlighting based on `activeSection`
    - Support horizontal (desktop) and vertical (mobile drawer) orientations
    - Use `resolveEditorialNavHref` for href resolution
    - _Requirements: 8.1, 8.2, 8.3, 8.4_

  - [ ] 6.4 Create `EditorialHeader` component (`src/components/editorial/EditorialHeader.tsx`)
    - "use client" component with sticky positioning and yellow background (`--editorial-header`)
    - Include: Logo (Applin brand), EditorialNav (desktop), search trigger icon, CTA "Acessar o Applin" (`target="_blank"`, `rel="noopener noreferrer"`, href `https://app.applin.com.br`)
    - Include mobile hamburger menu with drawer/sheet containing nav + search trigger + CTA
    - Use `useActiveSectionObserver` for active nav highlighting
    - Handle mobile drawer open/close, auto-close on viewport resize to desktop
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.10_

- [ ] 7. Create search overlay components
  - [ ] 7.1 Create `SearchInput` component (`src/components/editorial/SearchInput.tsx`)
    - Accessible input with ARIA label, placeholder text
    - Emit search query on change with 300ms debounce
    - Support keyboard: Escape to clear/close
    - _Requirements: 4.3, 4.6, 4.7_

  - [ ] 7.2 Create `SearchResults` component (`src/components/editorial/SearchResults.tsx`)
    - Render list of `SearchResult` items as links to article pages
    - Use `aria-live="polite"` for screen reader announcements
    - Show empty state message: "Nenhum artigo encontrado para '{query}'"
    - Support keyboard navigation (Enter to select)
    - _Requirements: 4.4, 4.6, 4.7_

  - [ ] 7.3 Create `SearchOverlay` component (`src/components/editorial/SearchOverlay.tsx`)
    - "use client" component accepting `open` and `onClose` props
    - Compose `SearchInput` + `SearchResults`
    - Import blog registry articles and call `searchArticles` on query change
    - Close on Escape key or overlay backdrop click
    - Will be loaded via `next/dynamic` with `{ ssr: false }` in the header
    - _Requirements: 4.1, 4.2, 4.3, 4.6, 4.7, 10.5_

- [ ] 8. Create editorial footer
  - [ ] 8.1 Create `EditorialFooter` component (`src/components/editorial/EditorialFooter.tsx`)
    - Yellow background (`--editorial-header`), dark text (`--editorial-text-on-header`)
    - Sections: Sobre o Applin, Categorias editoriais (links to anchors), Autor, Política editorial, Contato, Termos/Privacidade, Redes sociais (LinkedIn, Instagram, TikTok, YouTube, Facebook)
    - NO commercial CTAs, prices, or links to `/canvas`, `/precos`, `/pedido`
    - Responsive: column on mobile, grid on desktop
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7_

  - [ ]* 8.2 Write property test for editorial footer no commercial content
    - **Property 2: Editorial Footer Contains No Commercial Content**
    - **Validates: Requirements 2.3, 2.4**
    - Render EditorialFooter and verify output contains no href to `/canvas`, `/precos`, `/pedido` or checkout routes, no price labels or commercial CTA text

- [ ] 9. Checkpoint — All editorial chrome components complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 10. Create home page section components
  - [ ] 10.1 Create `ArticleCard` component (`src/components/editorial/ArticleCard.tsx`)
    - Reusable card rendering article title, category, excerpt, author, date, and optional image
    - White background surface with subtle border, moderate border-radius
    - Link to article slug
    - _Requirements: 3.4, 3.5, 3.6_

  - [ ] 10.2 Create `HeroFeatureSection` component (`src/components/editorial/HeroFeatureSection.tsx`)
    - Display a single featured article with large image and prominent title
    - Accept featured article data from `HomeEditorialData`
    - _Requirements: 3.2_

  - [ ] 10.3 Create `SecondaryArticlesGrid` component (`src/components/editorial/SecondaryArticlesGrid.tsx`)
    - Display 2-4 secondary articles in a responsive grid of cards alongside the hero
    - Accept `secondary` articles array from `HomeEditorialData`
    - _Requirements: 3.2_

  - [ ] 10.4 Create `RecentPublicationsSection` component (`src/components/editorial/RecentPublicationsSection.tsx`)
    - Chronological list of the 8 most recent articles
    - Accept `recent` articles array from `HomeEditorialData`
    - Section with id anchor for potential future use
    - _Requirements: 3.2_

  - [ ] 10.5 Create `ThemeSection` component (`src/components/editorial/ThemeSection.tsx`)
    - Render a single themed section (e.g., "Currículo") with its articles
    - Accept section title, anchor id, and articles array
    - Apply section `id` attribute for IntersectionObserver and anchor navigation
    - _Requirements: 3.2, 8.2_

  - [ ] 10.6 Create `EditorPicksSection` component (`src/components/editorial/EditorPicksSection.tsx`)
    - Display curated editor picks (priority-A articles)
    - Accept `editorPicks` array from `HomeEditorialData`
    - _Requirements: 3.2_

- [ ] 11. Replace layout and home page
  - [ ] 11.1 Replace header and footer in `(pt)/layout.tsx`
    - Import `EditorialHeader` and `EditorialFooter`
    - Remove `RootHeader` and old `Footer` usage
    - Wrap children in a div with `.editorial` class to activate editorial CSS variables
    - Set editorial gray background (`--editorial-bg`) on wrapper
    - _Requirements: 1.9, 2.7, 7.1_

  - [ ] 11.2 Replace home page content in `(pt)/page.tsx`
    - Remove `LandingPageClient` import and usage
    - Import `blogPostsFromRegistry` and call `buildHomeEditorialData`
    - Render editorial sections: `HeroFeatureSection`, `SecondaryArticlesGrid`, `RecentPublicationsSection`, themed `ThemeSection` components (one per CLUSTER_TO_SECTION bucket), `EditorPicksSection`
    - Update `metadata` export with editorial title, description, OpenGraph, canonical
    - _Requirements: 3.1, 3.2, 3.3, 3.8, 3.9, 9.1, 9.2, 9.5, 9.6_

  - [ ] 11.3 Add JSON-LD structured data for editorial home
    - Add `buildEditorialHomeStructuredData` function to `src/components/seo/StructuredData.tsx`
    - Include `Organization` (Applin, logo, sameAs social links) and `WebSite` (name, url, SearchAction with urlTemplate)
    - Render structured data in the home page via `<StructuredData>` component
    - _Requirements: 9.3, 9.4, 9.5_

  - [ ]* 11.4 Write property test for canonical domain invariant
    - **Property 8: Canonical Domain Invariant**
    - **Validates: Requirements 11.6**
    - Verify that the metadata canonical URL uses `https://applin.com.br` domain prefix

- [ ] 12. Modify article layout — remove commercial CTAs
  - [ ] 12.1 Remove commercial CTA components from `BlogArticleLayout.tsx`
    - Remove `BlogArticleCta` import and the final CTA section at bottom of article
    - Remove `BlogArticleBlocks` import and usage (renders ProductBanner/ProductGuide)
    - Keep: `BlogBreadcrumb`, `BlogArticleCover`, `BlogShareBar`, `BlogTableOfContents`, `RelatedBlogPosts`, `BlogAuthorCard`, `BlogArticleSources`
    - Preserve `blog-layout` class for typography
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

- [ ] 13. Checkpoint — Full integration complete
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 14. Smoke tests and integration verification
  - [ ] 14.1 Write smoke tests for layout and route integrity
    - Verify `(pt)/layout.tsx` renders `EditorialHeader` (not `RootHeader`)
    - Verify `(pt)/layout.tsx` renders `EditorialFooter` (not old `Footer`)
    - Verify `/precos`, `/modelos`, `/curriculo-com-ia` still resolve (not broken by removal)
    - Verify `/blog` hub is still accessible
    - Verify `SearchOverlay` uses dynamic import (not bundled in initial load)
    - _Requirements: 11.1, 11.2, 11.4, 11.5, 10.5_

  - [ ]* 14.2 Write integration test for article pages — no commercial CTAs
    - Render article page with mock data and verify no `BlogArticleCta`, `BlogProductBanner`, or `BlogProductGuide` components appear
    - Verify editorial header and footer are present
    - _Requirements: 5.1, 5.2, 5.3, 5.5, 6.6_

- [ ] 15. Final checkpoint — All tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The implementation follows the design's migration path: CSS first → new files → layout swap → article cleanup → metadata → verification
- All new files are created before any existing files are modified (steps 1-10 before step 11-12)
- `SearchOverlay` is lazy-loaded via `next/dynamic` with `{ ssr: false }` to avoid bundle impact

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "2.1"] },
    { "id": 1, "tasks": ["1.3", "1.4", "2.2", "3.1", "4.1"] },
    { "id": 2, "tasks": ["2.3", "3.2", "4.2", "6.1"] },
    { "id": 3, "tasks": ["6.2", "6.3", "7.1", "7.2", "10.1"] },
    { "id": 4, "tasks": ["6.4", "7.3", "8.1", "10.2", "10.3", "10.4", "10.5", "10.6"] },
    { "id": 5, "tasks": ["8.2", "11.1"] },
    { "id": 6, "tasks": ["11.2", "11.3", "12.1"] },
    { "id": 7, "tasks": ["11.4", "14.1", "14.2"] }
  ]
}
```
