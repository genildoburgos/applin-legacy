# Implementation Plan: SEO Route & Locale Consolidation

## Overview

Consolidar o portal editorial `apps/front-seo` para servir exclusivamente conteúdo PT-BR, removendo infraestrutura de internacionalização EN/ES, hub `/blog`, páginas comerciais, e produzindo sitemap limpo com URLs canônicas. A implementação segue o design: Redirect Engine em `next.config.ts`, middleware para bloqueio EN/ES, route handler para LPs com 410, sitemap generator simplificado, URL Matrix generator, locale config simplificada, canonical deduplication, e scripts de validação pré-deploy.

## Tasks

- [ ] 1. Simplify locale configuration and route-locale types
  - [ ] 1.1 Simplify `src/content/blog/config.ts` to PT-BR only
    - Remove `"en-US"` and `"es-ES"` entries from `BLOG_LOCALE_CONFIG`
    - Change `BlogLocale` type to literal `"pt-BR"`
    - Remove `BlogHreflang` type (unnecessary with single locale)
    - Remove `BLOG_LOCALE_BASE_PATHS` EN/ES entries
    - Simplify `BLOG_CLUSTERS` to contain only `"pt-BR"` labels
    - Remove `BLOG_TARGET_MARKETS` entries for non-BR markets if unused
    - Ensure `BLOG_LOCALES` array contains only `["pt-BR"]`
    - _Requirements: 2.2, 2.9_

  - [ ] 1.2 Simplify `src/lib/seo/route-locale.ts` to fixed PT-BR returns
    - Change `RouteHtmlLang` to literal type `"pt-BR"`
    - Change `RouteUiLanguage` to literal type `"pt"`
    - Simplify `getRouteHtmlLang()` to always return `"pt-BR"`
    - Simplify `getRouteUiLanguage()` to always return `"pt"`
    - Simplify `isBlogRoute()` to check only `/blog` and `/blog/` prefix (no EN/ES)
    - Remove `allowsStoredUiLanguage()` if only used for locale switching
    - _Requirements: 2.9_

  - [ ] 1.3 Update `src/lib/seo/institutional-routes.ts` to remove locale indirection
    - Remove `RouteUiLanguage` import dependency on union type
    - Simplify `getInstitutionalRouteAlternates()` to not emit `x-default`
    - Remove commercial routes (`curriculo-com-ia`, `precos`, `modelos`) from `INSTITUTIONAL_ROUTE_MAP`
    - Keep only: `home`, `ajuda`, `termos`, `privacidade`, `reembolso`
    - _Requirements: 2.6, 4.11_

  - [ ] 1.4 Fix all TypeScript compilation errors caused by type simplification
    - Run `npm run build` in `apps/front-seo` and fix any type errors
    - Update all files importing `BlogLocale`, `BlogHreflang`, `RouteHtmlLang`, `RouteUiLanguage`
    - Ensure no file references removed union members
    - _Requirements: 2.9, 2.12_

  - [ ]* 1.5 Write property test for locale config invariants
    - **Property 11: No international locale signals in rendered output**
    - Verify `BLOG_LOCALE_CONFIG` has exactly 1 key (`"pt-BR"`)
    - Verify `getRouteHtmlLang()` always returns `"pt-BR"` for any pathname
    - Verify `getRouteUiLanguage()` always returns `"pt"` for any pathname
    - **Validates: Requirements 2.5, 2.6, 2.7**

- [ ] 2. Implement Redirect Engine in `next.config.ts`
  - [ ] 2.1 Add commercial and blog hub redirects to `next.config.ts`
    - Add `/blog` → `/` (301 permanent)
    - Add `/blog/` → `/` (301 permanent)
    - Add `/precos` → `https://app.applin.com.br` (301 permanent, `basePath: false`)
    - Add `/curriculo-com-ia` → `/blog/curriculo-com-ia` (301 permanent)
    - Add `/modelos` → `/blog/curriculo-simples-pronto` (301 permanent)
    - Add `/lp/template-gratis` → `/blog/curriculo-com-ia` (301 permanent)
    - Add `/lp/template-gratis-obrigado` → `/blog/curriculo-com-ia` (301 permanent)
    - _Requirements: 1.1, 4.1, 4.2, 4.3, 4.4_

  - [ ] 2.2 Create `generateInternationalRedirects()` function for EN/ES article redirects
    - Read blog registry to find EN/ES articles with published PT-BR equivalents
    - Generate 301 redirects from `/en/blog/{en-slug}` → `/blog/{pt-slug}`
    - Generate 301 redirects from `/es/blog/{es-slug}` → `/blog/{pt-slug}`
    - Resolve chains: if PT destination itself is a redirect source, point to final target
    - _Requirements: 3.2, 3.6_

  - [ ]* 2.3 Write property test for blog hub redirect stripping query params
    - **Property 1: Blog hub redirect discards query parameters**
    - Use `fc.webQueryParameters()` to generate arbitrary query strings
    - Verify redirect destination is always `/` without query params
    - **Validates: Requirements 1.1**

  - [ ]* 2.4 Write property test for international article URL resolution
    - **Property 5: International article URL resolution**
    - Use `fc.constantFrom(...internationalEntries)` generator
    - Verify: published PT equivalent → 301 to `/blog/{pt-slug}`, otherwise → 410
    - **Validates: Requirements 3.2, 3.3**

  - [ ]* 2.5 Write property test for no redirect chains exceeding 1 hop
    - **Property 6: No redirect chains exceed 1 hop**
    - Use `fc.constantFrom(...allRedirects)` to iterate all redirect rules
    - Verify no redirect destination is itself a redirect source
    - **Validates: Requirements 3.6, 7.4**

  - [ ]* 2.6 Write property test for commercial redirects preserving query strings
    - **Property 8: Commercial redirects preserve query strings**
    - Use `fc.tuple(fc.constantFrom(...commercialSources), fc.webQueryParameters())`
    - Verify Location header contains destination + query string
    - **Validates: Requirements 4.9**

- [ ] 3. Implement EN/ES Route Blocker middleware
  - [ ] 3.1 Create `src/middleware.ts` to return 404 for `/en/*` and `/es/*`
    - Check pathname for `/en`, `/en/`, `/es`, `/es/` prefixes
    - Rewrite to `/not-found` with status 404
    - Configure matcher: `['/en/:path*', '/es/:path*']`
    - Ensure middleware does NOT intercept paths that have explicit 301 redirects in `next.config.ts`
    - _Requirements: 2.1_

  - [ ]* 3.2 Write unit tests for middleware EN/ES blocking
    - Test `/en` returns 404
    - Test `/en/blog/some-slug` returns 404
    - Test `/es/blog/some-slug` returns 404
    - Test `/enterprise` does NOT trigger (false positive check)
    - _Requirements: 2.1_

- [ ] 4. Implement LP Gone Handler
  - [ ] 4.1 Create `src/app/(pt)/lp/[...slug]/route.ts` returning 410 Gone
    - Implement GET handler returning `NextResponse` with status 410
    - Body content: minimal "Gone" text or empty
    - This catches all `/lp/*` paths not already redirected in `next.config.ts`
    - _Requirements: 4.6, 4.7_

  - [ ]* 4.2 Write property test for /lp/ paths returning 410
    - **Property 7: All /lp/ paths return 410 Gone**
    - Use `fc.stringMatching(/^[a-z0-9-]+$/)` for arbitrary LP slugs
    - Exclude explicitly redirected LP slugs (`template-gratis`, `template-gratis-obrigado`)
    - Verify response is 410
    - **Validates: Requirements 4.6, 4.7**

- [ ] 5. Checkpoint — Ensure redirects, middleware, and route handlers compile
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement Sitemap Generator
  - [ ] 6.1 Rewrite `src/app/sitemap.ts` to emit only canonical PT-BR URLs
    - Include `/` (home) with priority 1, changeFrequency `weekly`
    - Include institutional pages (`/ajuda`, `/termos`, `/privacidade`, `/reembolso`)
    - Include published PT-BR blog articles from registry (`/blog/[slug]`)
    - Use `post.updatedAt` as `lastModified` when present, omit otherwise
    - Prefix all URLs with `https://applin.com.br`
    - Do NOT include `/blog` (hub), EN/ES URLs, commercial routes, or LPs
    - Ensure no URL contains `?` character
    - Cap at 1000 URLs maximum
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 5.10, 5.11_

  - [ ]* 6.2 Write property test for sitemap URL membership invariant
    - **Property 9: Sitemap URL membership invariant**
    - Use `fc.constantFrom(...sitemapUrls)` to iterate generated sitemap
    - Verify: starts with `https://applin.com.br`, no `?`, no `/en/` or `/es/`, no commercial routes, no `/blog` without slug, unique, total ≤ 1000
    - **Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.10, 5.11, 6.2**

  - [ ]* 6.3 Write property test for sitemap lastModified derivation
    - **Property 10: Sitemap lastModified derived from article updatedAt**
    - Use `fc.constantFrom(...publishedPosts)` to check each post
    - Verify: if `updatedAt` exists → `lastModified` equals it; if not → `lastModified` omitted
    - **Validates: Requirements 5.7, 5.8, 5.9**

- [ ] 7. Implement canonical deduplication and metadata cleanup
  - [ ] 7.1 Set static canonical `/` on home page metadata
    - In `src/app/(pt)/page.tsx`, set `alternates: { canonical: '/' }` in metadata
    - Ensure `metadataBase` is `https://applin.com.br`
    - This deduplicates `/?q=` variants without noindex
    - _Requirements: 6.1, 6.3, 6.5_

  - [ ] 7.2 Remove hreflang alternate tags from all pages and layouts
    - Remove `alternates.languages` with `en`, `es`, `x-default` from all `generateMetadata` / `metadata` exports
    - Remove any `<link rel="alternate" hreflang="...">` manual tags
    - Ensure no page outputs hreflang for EN/ES/x-default
    - _Requirements: 2.5, 2.6, 2.7_

  - [ ] 7.3 Remove language selector UI components from Header/Footer
    - Remove any locale switcher dropdown, links, or buttons
    - Ensure Header and Footer do not render language selection elements
    - _Requirements: 2.8_

  - [ ]* 7.4 Write property test for search canonical deduplication
    - **Property 12: Search canonical deduplication**
    - Use `fc.unicodeString()` for arbitrary `q` param values
    - Verify rendered HTML contains `<link rel="canonical" href="https://applin.com.br/" />`
    - Verify no `<meta name="robots" content="noindex">` present
    - **Validates: Requirements 6.1, 6.3, 6.5**

- [ ] 8. Update blog article structured data and breadcrumbs
  - [ ] 8.1 Remove `/blog` hub references from article JSON-LD
    - Ensure no `@id`, `url`, `mainEntityOfPage`, `isPartOf` field contains `/blog` without a slug
    - Maintain `@type` as `"BlogPosting"` or `"Article"`
    - _Requirements: 1.5, 1.7_

  - [ ] 8.2 Update breadcrumb structure to: Início > Categoria > Título
    - Change breadcrumb to link "Início" → `/`, "Categoria" → section on home, text → article title
    - Remove any breadcrumb item pointing to `/blog`
    - _Requirements: 1.4_

  - [ ] 8.3 Add `CollectionPage` + `WebSite` JSON-LD to home page
    - Add structured data with `@type`, `@id`, `url`, `name`, `description`, `hasPart`
    - `hasPart` references listed articles
    - _Requirements: 1.6_

  - [ ]* 8.4 Write property test for article JSON-LD no /blog hub references
    - **Property 3: Article JSON-LD contains no /blog hub references**
    - Use `fc.constantFrom(...publishedPosts)` to check each article
    - Verify `@type` is `"BlogPosting"` or `"Article"`
    - Verify no field value matches `/blog` without a trailing slug
    - **Validates: Requirements 1.5, 1.7**

  - [ ]* 8.5 Write property test for breadcrumb format
    - **Property 4: Article breadcrumbs follow consolidated format**
    - Use `fc.constantFrom(...publishedPosts)` for each article with category
    - Verify: first item links to `/` labeled "Início", second links to category, third is title text
    - No breadcrumb item references `/blog`
    - **Validates: Requirements 1.4**

- [ ] 9. Checkpoint — Ensure full build passes with all changes
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 10. Remove EN/ES files and commercial page routes
  - [ ] 10.1 Delete EN/ES draft manifests and content components
    - Delete `src/content/blog/enDraft.ts`
    - Delete `src/content/blog/esDraft.ts`
    - Delete `src/content/blog/EnDraftContent.tsx`
    - Delete `src/content/blog/EsDraftContent.tsx`
    - Delete any other TSX components exclusively for EN/ES rendering
    - _Requirements: 2.3, 2.4_

  - [ ] 10.2 Remove commercial page route directories
    - Remove route directory for `/precos` page
    - Remove route directory for `/modelos` page
    - Remove route directory for `/curriculo-com-ia` page (if it's a page, not just a redirect)
    - Remove all LP route directories under `src/app/(pt)/lp/` except the catch-all `[...slug]`
    - _Requirements: 4.11_

  - [ ] 10.3 Ensure institutional pages remain active with correct robots meta
    - Verify `/ajuda`, `/termos`, `/privacidade`, `/reembolso` still serve 200
    - Ensure each has `<meta name="robots" content="index, follow">`
    - _Requirements: 4.8_

- [ ] 11. Implement URL Matrix Generator script
  - [ ] 11.1 Create `scripts/generate-url-matrix.ts`
    - Read blog registry to enumerate all EN/ES article URLs
    - Map each to destination: 301 to PT equivalent (if published) or 410 (if not)
    - Include commercial URLs with their redirect destinations
    - Output columns: URL original, locale, articleId, URL destino, código HTTP, justificativa
    - Output as CSV or Markdown table to `docs/url-matrix.md`
    - _Requirements: 3.1, 3.5, 3.7, 4.10_

  - [ ]* 11.2 Write unit tests for URL Matrix generation logic
    - Test article with published PT translation → 301
    - Test article without PT translation → 410
    - Test article with draft PT translation → 410
    - Test commercial URLs map correctly
    - _Requirements: 3.1, 3.2, 3.3_

- [ ] 12. Implement build-time redirect target validation
  - [ ] 12.1 Create `scripts/validate-redirect-targets.ts`
    - Import blog registry and check required slugs exist as published PT-BR articles
    - Required slugs: `curriculo-com-ia`, `curriculo-simples-pronto`
    - If any slug missing, throw error with descriptive message
    - Integrate into build script (`prebuild` or explicit call in `npm run build`)
    - _Requirements: 4.5_

  - [ ]* 12.2 Write unit tests for redirect target validation
    - Test with all required slugs present → no error
    - Test with missing slug → throws with slug name in error message
    - _Requirements: 4.5_

- [ ] 13. Implement pre-deploy validation scripts
  - [ ] 13.1 Create `scripts/validate-redirects.ts` — redirect chain detection
    - For each redirect in `next.config.ts`, follow the chain
    - Report FAIL if any chain has 2+ hops
    - Exit with non-zero code on failure
    - Handle connection errors gracefully (mark as "status: erro de conexão")
    - _Requirements: 7.4_

  - [ ] 13.2 Create `scripts/validate-internal-links.ts` — broken link detection
    - Scan all `.tsx` files and `.mdx`/`.md` blog content
    - Find internal links (`href` starting with `/` or domain)
    - Report FAIL if any link points to a URL in `redirects()` sources
    - Exit with non-zero code on failure
    - _Requirements: 7.5_

  - [ ]* 13.3 Write unit tests for redirect chain validator
    - Test clean redirects → pass
    - Test intentional chain (A→B→C) → fail reported
    - _Requirements: 7.4_

- [ ] 14. Implement published slug route check (200 vs 404)
  - [ ]* 14.1 Write property test for published slugs serve 200, unknown serve 404
    - **Property 2: Published slugs serve 200, unknown slugs serve 404**
    - Use `fc.oneof(fc.constantFrom(...publishedSlugs), fc.stringMatching(/^[a-z0-9-]+$/))` 
    - Verify: if slug in published set → 200, else → 404
    - **Validates: Requirements 1.2, 1.3**

- [ ] 15. Final checkpoint — Ensure full build and all tests pass
  - Run `npm run build` in `apps/front-seo` — must complete with zero errors
  - Run `npm run test -- --run` — all unit and property tests pass
  - Verify no files in `apps/front/` were modified
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document (Properties 1–12)
- Unit tests validate specific examples and edge cases
- All code is TypeScript 5, tested with Vitest 3 + fast-check
- The app at `apps/front/` must NOT be modified — all changes are in `apps/front-seo/`
- Run property tests with `numRuns: 100` minimum as specified in design

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["1.4", "2.1", "3.1", "4.1"] },
    { "id": 2, "tasks": ["1.5", "2.2", "3.2", "4.2", "6.1", "7.1", "7.2", "7.3"] },
    { "id": 3, "tasks": ["2.3", "2.4", "2.5", "2.6", "6.2", "6.3", "7.4", "8.1", "8.2", "8.3"] },
    { "id": 4, "tasks": ["8.4", "8.5", "10.1", "10.2", "10.3"] },
    { "id": 5, "tasks": ["11.1", "12.1", "13.1", "13.2"] },
    { "id": 6, "tasks": ["11.2", "12.2", "13.3", "14.1"] }
  ]
}
```
