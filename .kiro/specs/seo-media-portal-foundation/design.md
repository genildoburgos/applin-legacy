# Design Document — SEO Media Portal Foundation

## Overview

This design transforms the `apps/front-seo` home page from a commercial SaaS landing into an editorial media portal focused on career and employability content. The transformation involves:

1. **New Editorial Header** — yellow (`#F2C94C`) sticky header with editorial navigation, search, and a single external CTA
2. **New Institutional Footer** — yellow footer with editorial sections, no commercial CTAs
3. **Editorial Home Page** — replaces `LandingPageClient` with a content portal (featured article, recents, themed sections)
4. **Client-Side Search** — filters ~46 articles by title/description/excerpt/category with debounce
5. **Article Layout Adaptation** — removes all commercial CTAs, adapts to gray background + white surfaces
6. **Editorial Design Tokens** — new CSS variables scoped via `.editorial` class, coexisting with existing theme
7. **Metadata/JSON-LD** — editorial identity with `WebSite`, `Organization`, `SearchAction`

The architecture prioritizes zero-regression on existing URLs, minimal bundle impact (lazy-loaded search), and WCAG AA compliance throughout.

---

## Architecture

### High-Level System Diagram

```mermaid
graph TD
    subgraph "Next.js App Router"
        A["(pt)/layout.tsx"] --> B["EditorialHeader"]
        A --> C["Page Content"]
        A --> D["EditorialFooter"]
        
        C --> E["/ (EditorialHome)"]
        C --> F["/blog/[slug] (Articles)"]
        C --> G["Other existing routes"]
    end
    
    subgraph "Data Layer"
        H["registry.generated.ts"] --> I["blogPostsFromRegistry"]
        I --> J["HomeDataService"]
        I --> K["SearchService"]
    end
    
    subgraph "Design System"
        L["globals.css (.editorial scope)"]
        M["Editorial CSS Variables"]
    end
    
    E --> J
    B --> K
    L --> B
    L --> D
    L --> E
```

### Layout Strategy

The editorial UI wraps the existing `(pt)/layout.tsx` by:
1. Adding an `.editorial` class to the body/wrapper when rendering editorial pages
2. Replacing `RootHeader` and `Footer` imports conditionally based on route context
3. Keeping `AppRootLayout` unchanged (font loading, providers, analytics intact)

```mermaid
flowchart LR
    subgraph "Current"
        CL["(pt)/layout.tsx"] --> RH["RootHeader"]
        CL --> Page
        CL --> F["Footer"]
    end
    
    subgraph "New"
        NL["(pt)/layout.tsx"] --> EH["EditorialHeader"]
        NL --> NP["Page"]
        NL --> EF["EditorialFooter"]
    end
```

**Decision:** Replace header/footer directly in `(pt)/layout.tsx` rather than using conditional rendering. The commercial header/footer are no longer needed on any `(pt)` route since the editorial portal is the new identity. Commercial pages (`/precos`, `/modelos`, `/curriculo-com-ia`) continue to exist but adopt the editorial chrome.

---

## Components and Interfaces

### Component Tree

```
(pt)/layout.tsx
├── EditorialHeader (sticky, yellow)
│   ├── Logo (Applin brand)
│   ├── EditorialNav (desktop: horizontal links)
│   ├── SearchTrigger (icon button)
│   ├── ExternalCTA ("Acessar o Applin")
│   ├── MobileMenuButton (hamburger)
│   └── MobileDrawer (sheet with nav + search + CTA)
├── [Page Content]
│   ├── EditorialHome (/)
│   │   ├── HeroFeatureSection (1 featured article)
│   │   ├── SecondaryArticlesGrid (2-4 cards)
│   │   ├── RecentPublicationsSection (chronological list)
│   │   ├── ThemeSections (per cluster: Currículo, Carreira, etc.)
│   │   └── EditorPicksSection (curated highlights)
│   ├── BlogArticleLayout (existing, modified)
│   │   └── [No BlogArticleCta, BlogProductBanner, BlogProductGuide]
│   └── [Other routes unchanged]
├── SearchOverlay (lazy-loaded, dynamic import)
│   ├── SearchInput (with ARIA)
│   ├── SearchResults (live region)
│   └── SearchEmptyState
└── EditorialFooter (yellow)
    ├── AboutSection
    ├── CategoriesSection
    ├── AuthorSection
    ├── EditorialPolicySection
    ├── ContactSection
    ├── LegalLinksSection
    └── SocialLinksSection
```

### Component Interfaces (Low-Level)

#### EditorialHeader

```typescript
// src/components/editorial/EditorialHeader.tsx
"use client";

interface EditorialHeaderProps {
  /** Currently not needed — no props required for the first phase */
}

// Internal state:
// - mobileMenuOpen: boolean
// - searchOpen: boolean
// - activeSection: string | null (from IntersectionObserver)

export default function EditorialHeader(): JSX.Element;
```

#### EditorialNav

```typescript
// src/components/editorial/EditorialNav.tsx

interface NavItem {
  label: string;       // e.g. "Início", "Currículo"
  href: string;        // e.g. "/", "#curriculo"
  anchor?: string;     // section id for IntersectionObserver
}

interface EditorialNavProps {
  items: NavItem[];
  activeSection: string | null;
  orientation: "horizontal" | "vertical";
  onItemClick?: () => void;  // for mobile drawer close
}

export default function EditorialNav(props: EditorialNavProps): JSX.Element;
```

#### Navigation Items (constant)

```typescript
// src/components/editorial/editorial-nav-config.ts

export const EDITORIAL_NAV_ITEMS: NavItem[] = [
  { label: "Início", href: "/", anchor: undefined },
  { label: "Currículo", href: "#curriculo", anchor: "curriculo" },
  { label: "Carreira", href: "#carreira", anchor: "carreira" },
  { label: "Emprego", href: "#emprego", anchor: "emprego" },
  { label: "Profissões", href: "#profissoes", anchor: "profissoes" },
  { label: "Mercado de trabalho", href: "#mercado-de-trabalho", anchor: "mercado-de-trabalho" },
];
```

#### Navigation Anchor Resolution

```typescript
// src/lib/editorial/resolveNavHref.ts

/**
 * Resolves a navigation href based on the current pathname.
 * - On home (/): returns the anchor as-is (#curriculo)
 * - On any other page: returns /#curriculo (full path to home + anchor)
 */
export function resolveEditorialNavHref(
  navHref: string,
  currentPathname: string
): string {
  if (navHref === "/") return "/";
  if (currentPathname === "/") return navHref; // already on home, just #anchor
  return `/${navHref}`; // redirect to home with anchor
}
```

#### useActiveSectionObserver Hook

```typescript
// src/hooks/useActiveSectionObserver.ts

/**
 * Uses IntersectionObserver to determine which editorial section
 * is currently in view. Returns the ID of the active section.
 * 
 * @param sectionIds - Array of section DOM IDs to observe
 * @param options - IntersectionObserver options (threshold, rootMargin)
 * @returns The ID of the currently active (most visible) section, or null
 */
export function useActiveSectionObserver(
  sectionIds: string[],
  options?: { threshold?: number; rootMargin?: string }
): string | null;
```

**Algorithm:**
1. Create `IntersectionObserver` with `threshold: 0.3` and `rootMargin: "-80px 0px -40% 0px"` (accounts for sticky header)
2. Track which sections are currently intersecting
3. Return the topmost intersecting section (lowest `boundingClientRect.top`)
4. Cleanup observer on unmount

#### SearchOverlay (lazy-loaded)

```typescript
// src/components/editorial/SearchOverlay.tsx
"use client";

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

// Loaded via: const SearchOverlay = dynamic(() => import('./SearchOverlay'), { ssr: false })

export default function SearchOverlay({ open, onClose }: SearchOverlayProps): JSX.Element;
```

#### Search Logic (pure function)

```typescript
// src/lib/editorial/searchArticles.ts

import type { BlogRegistryPost } from "@/content/blog/registry";

export interface SearchResult {
  article: BlogRegistryPost;
  matchField: "title" | "description" | "excerpt" | "category";
}

/**
 * Filters articles by matching query against title, description, excerpt, and category.
 * Case-insensitive, accent-insensitive matching using normalize("NFD").
 * 
 * @param articles - All articles from registry
 * @param query - Search query string (trimmed)
 * @param locale - Filter by locale (default "pt-BR")
 * @returns Filtered results with match field indicator, limited to 20 results
 */
export function searchArticles(
  articles: readonly BlogRegistryPost[],
  query: string,
  locale?: string
): SearchResult[];
```

**Algorithm:**
1. If `query.trim().length < 2`, return empty array
2. Normalize query: lowercase, strip diacritics via `normalize("NFD").replace(/[\u0300-\u036f]/g, "")`
3. Filter `articles` where locale matches (default `pt-BR`)
4. For each article, check normalized title/description/excerpt/category contains normalized query
5. Return first 20 matches with `matchField` indicating which field matched first

#### EditorialHome

```typescript
// src/app/(pt)/page.tsx (replacement)

import type { Metadata } from "next";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title: "Applin — Portal de Carreira e Empregabilidade",
  description: "Conteúdo editorial sobre currículo, carreira, emprego e empregabilidade. Artigos, guias e dicas para profissionais em todas as fases da vida profissional.",
  openGraph: {
    title: "Applin — Portal de Carreira e Empregabilidade",
    description: "Conteúdo editorial sobre currículo, carreira, emprego e empregabilidade.",
    url: "https://applin.com.br/",
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Applin — Portal de Carreira e Empregabilidade" }],
  },
  alternates: { canonical: "https://applin.com.br/" },
  robots: { index: true, follow: true },
};

export default function EditorialHomePage(): JSX.Element;
```

#### Home Data Transformation

```typescript
// src/lib/editorial/homeData.ts

import type { BlogRegistryPost } from "@/content/blog/registry";
import type { BlogCluster } from "@/content/blog/config";

export interface HomeEditorialData {
  featured: BlogRegistryPost | null;
  secondary: BlogRegistryPost[];        // 2-4 articles
  recent: BlogRegistryPost[];            // up to 8, chronological
  byTheme: Record<string, BlogRegistryPost[]>;  // cluster → articles
  editorPicks: BlogRegistryPost[];       // manually curated or priority-A articles
}

/**
 * Cluster-to-section mapping for navigation anchors
 */
export const CLUSTER_TO_SECTION: Record<string, string> = {
  "ats-fundamentos": "curriculo",
  "formatacao-legibilidade": "curriculo",
  "palavras-chave": "curriculo",
  "plataformas-recrutamento": "emprego",
  "carreira": "carreira",
  "profissoes-oficios": "profissoes",
  "profissionais-50-plus": "mercado-de-trabalho",
  "experiencia-informal-autonomo": "mercado-de-trabalho",
  "retorno-mercado": "mercado-de-trabalho",
};

/**
 * Transforms the flat blog registry into structured home sections.
 * Only includes published pt-BR articles.
 */
export function buildHomeEditorialData(
  articles: readonly BlogRegistryPost[]
): HomeEditorialData;
```

**Algorithm:**
1. Filter articles: `status === "published"` and `locale === "pt-BR"`
2. Sort by `updatedAt` descending (most recent first)
3. **Featured**: First article with `editorial.priority === "A"` or first `pillar` article; fallback to most recent
4. **Secondary**: Next 3 articles after featured (skip featured)
5. **Recent**: First 8 articles by `updatedAt` (may overlap with secondary)
6. **By Theme**: Group articles by `CLUSTER_TO_SECTION` mapping into 5 buckets (curriculo, carreira, emprego, profissoes, mercado-de-trabalho), max 6 per bucket
7. **Editor Picks**: Articles with `editorial.priority === "A"`, max 4

#### EditorialFooter

```typescript
// src/components/editorial/EditorialFooter.tsx

export default function EditorialFooter(): JSX.Element;
```

No props needed. Static content with links to categories (anchors), legal pages (terms/privacy), social profiles, and editorial policy.

#### Modified BlogArticleLayout

```typescript
// Changes to existing src/components/blog/BlogArticleLayout.tsx:
// 1. Remove BlogArticleCta import and usage
// 2. Remove BlogArticleBlocks (which renders ProductBanner/ProductGuide)
// 3. Keep: BlogBreadcrumb, BlogArticleCover, BlogShareBar, BlogTableOfContents,
//    RelatedBlogPosts, BlogAuthorCard, BlogArticleSources
```

#### JSON-LD for Editorial Home

```typescript
// src/components/seo/StructuredData.tsx — new export

export function buildEditorialHomeStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://applin.com.br/#organization",
        name: "Applin",
        url: "https://applin.com.br",
        logo: { "@type": "ImageObject", url: "https://applin.com.br/images/logo-full.png" },
        sameAs: [
          "https://www.linkedin.com/company/applin-ia",
          "https://www.instagram.com/applin.ia/",
          "https://www.tiktok.com/@applin.ia",
          "https://www.youtube.com/@applin_ia",
          "https://www.facebook.com/applin.ia/",
        ],
      },
      {
        "@type": "WebSite",
        "@id": "https://applin.com.br/#website",
        name: "Applin — Portal de Carreira e Empregabilidade",
        url: "https://applin.com.br",
        description: "Conteúdo editorial sobre currículo, carreira, emprego e empregabilidade.",
        publisher: { "@id": "https://applin.com.br/#organization" },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: "https://applin.com.br/?q={search_term_string}",
          },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}
```

---

## Data Models

### BlogRegistryPost (existing, unchanged)

```typescript
interface BlogRegistryPost {
  articleId: string;
  locale: BlogArticleLocale;           // "pt-BR" | "en-US" | "es-ES"
  slug: string;
  status: "draft" | "published";
  title: string;
  description: string;
  excerpt: string;
  category: string;
  cluster: BlogCluster;
  searchIntent: BlogSearchIntent;
  primaryQuestion: string;
  commercialTarget: BlogCommercialTarget;
  recommendedOn: readonly BlogCommercialTarget[];
  relatedArticleIds: readonly string[];
  publishedAt?: string;
  updatedAt: string;
  reviewedAt?: string;
  readingTime: string;
  authorName: string;
  heroAnswer: string;
  tags: readonly string[];
  keyTakeaways?: readonly string[];
  sources?: readonly BlogArticleSource[];
  faq?: readonly BlogArticleFaqItem[];
  media?: BlogArticleMedia;
  blocks?: BlogArticleBlocks;
  persona?: CanvasPersonaKey;
}
```

### HomeEditorialData (new)

```typescript
interface HomeEditorialData {
  featured: BlogRegistryPost | null;
  secondary: BlogRegistryPost[];       // max 4
  recent: BlogRegistryPost[];          // max 8
  byTheme: Record<string, BlogRegistryPost[]>;  // keyed by section anchor
  editorPicks: BlogRegistryPost[];     // max 4
}
```

### SearchResult (new)

```typescript
interface SearchResult {
  article: BlogRegistryPost;
  matchField: "title" | "description" | "excerpt" | "category";
}
```

### Editorial Color Palette (CSS variables)

```typescript
// Conceptual model — implemented as CSS custom properties
interface EditorialPalette {
  "--editorial-bg": "#E5E7EB";
  "--editorial-surface": "#FFFFFF";
  "--editorial-header": "#F2C94C";
  "--editorial-text-on-header": "#171717";
  "--editorial-cta-bg": "#171717";
  "--editorial-cta-text": "#FFFFFF";
  "--editorial-border": "#D1D5DB";
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: WCAG AA Contrast Compliance

*For any* color pair (text color, background color) defined in the editorial design palette, the WCAG 2.1 relative luminance contrast ratio SHALL be ≥ 4.5:1 for normal text and ≥ 3:1 for large text.

**Validates: Requirements 1.8, 2.6, 6.4, 7.2**

### Property 2: Editorial Footer Contains No Commercial Content

*For any* rendering of the EditorialFooter component, the output SHALL NOT contain any href pointing to `/canvas`, `/precos`, `/pedido`, or any checkout-related route, AND SHALL NOT contain price labels, commercial CTA text, or sales arguments.

**Validates: Requirements 2.3, 2.4**

### Property 3: Search Filtering Correctness

*For any* non-empty query string (≥ 2 characters) and any set of published pt-BR articles, every article in the search results SHALL contain the normalized query in at least one of: title, description, excerpt, or category. Conversely, no article whose normalized searchable fields do not contain the normalized query SHALL appear in the results.

**Validates: Requirements 4.2**

### Property 4: Home Section Data Transformation Preserves Articles

*For any* set of published pt-BR articles from the registry, the `buildHomeEditorialData` function SHALL:
- Return a `featured` article that exists in the input set
- Return `secondary` articles that are distinct from `featured` and exist in the input set
- Return `byTheme` articles where each article's cluster maps correctly to the section key via `CLUSTER_TO_SECTION`

**Validates: Requirements 3.3**

### Property 5: Navigation Anchor Resolution

*For any* navigation href (anchor format `#section`) and any current pathname, `resolveEditorialNavHref` SHALL return the anchor as-is when `pathname === "/"`, and SHALL return `/#section` (prefixed with `/`) when pathname is any other route.

**Validates: Requirements 8.5**

### Property 6: Active Section Detection

*For any* set of section visibility states (a mapping of section IDs to boolean visibility), the active section SHALL be the topmost visible section (first in document order among those marked visible), or null if no section is visible.

**Validates: Requirements 8.4**

### Property 7: CSS Variable Coexistence

*For any* existing CSS custom property defined in `:root` (the current theme), adding editorial-scoped variables under `.editorial` SHALL NOT alter the computed value of the existing property when the `.editorial` class is not applied.

**Validates: Requirements 7.5**

### Property 8: Canonical Domain Invariant

*For any* page route rendered by the application, the canonical URL in metadata SHALL use the `https://applin.com.br` domain prefix.

**Validates: Requirements 11.6**

---

## Error Handling

### Search

| Scenario | Handling |
|----------|----------|
| Query < 2 chars | Return empty results, show hint text |
| No results found | Show friendly empty state: "Nenhum artigo encontrado para '{query}'" |
| Registry empty/unavailable | Show editorial home without search results (graceful degradation) |

### Home Data

| Scenario | Handling |
|----------|----------|
| No published pt-BR articles | Render home with empty sections (unlikely but handled) |
| No priority-A articles for featured | Fall back to most recent article |
| Cluster has 0 articles | Skip that theme section entirely |

### Navigation

| Scenario | Handling |
|----------|----------|
| IntersectionObserver not supported | No active highlighting (progressive enhancement) |
| Anchor target doesn't exist on page | Browser handles gracefully (scroll to top) |

### Header/Footer

| Scenario | Handling |
|----------|----------|
| External CTA link unreachable | `target="_blank"` opens new tab — no client-side error |
| Mobile drawer open + resize to desktop | Auto-close drawer on viewport change |

---

## Testing Strategy

### Unit Tests (Vitest + Testing Library)

- **EditorialHeader**: renders logo, nav items, CTA with correct attributes, mobile menu toggle
- **EditorialFooter**: renders all sections, no commercial links/text
- **EditorialNav**: renders items, applies active class correctly
- **SearchOverlay**: ARIA attributes, keyboard navigation (Escape/Enter)
- **Home sections**: render correct structure with mock data
- **Metadata**: title, description, canonical values
- **JSON-LD**: correct schema types and required fields

### Property-Based Tests (Vitest + fast-check)

The project uses Vitest 3 as test runner. Property-based tests will use `fast-check` library.

**Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with comment: `// Feature: seo-media-portal-foundation, Property N: <description>`

**Target functions for PBT:**
1. `searchArticles()` — pure function, wide input space (any query × any article set)
2. `resolveEditorialNavHref()` — pure function, any pathname × any anchor
3. `buildHomeEditorialData()` — pure function, any article array → structured output
4. `useActiveSectionObserver` logic (extracted as pure function for testing)
5. WCAG contrast calculation — pure math function, any two hex colors
6. Editorial palette pairs — enumerate all defined pairs, verify contrast

### Integration Tests

- Full page render of `/` with real registry data → correct sections appear
- Full page render of article pages → no commercial CTAs present
- `/blog` hub still accessible
- Lighthouse CI for LCP ≤ 2.5s, CLS ≤ 0.1

### Smoke Tests

- `(pt)/layout.tsx` renders `EditorialHeader` (not `RootHeader`)
- `(pt)/layout.tsx` renders `EditorialFooter` (not old `Footer`)
- `/precos`, `/modelos`, `/curriculo-com-ia` still resolve (200 status)
- `sitemap.xml` and `robots.txt` return 200
- Dynamic import used for `SearchOverlay`

---

## Implementation Notes

### CSS Variables Strategy

New variables are scoped under `.editorial` class applied to the page wrapper:

```css
/* globals.css — appended */
.editorial {
  --editorial-bg: #E5E7EB;
  --editorial-surface: #FFFFFF;
  --editorial-header: #F2C94C;
  --editorial-text-on-header: #171717;
  --editorial-cta-bg: #171717;
  --editorial-cta-text: #FFFFFF;
  --editorial-border: #D1D5DB;
  --editorial-radius: 0.5rem; /* 8px max */
}
```

This coexists with existing `:root` and `[data-theme="obsidian"]` without conflicts.

### File Structure (new files)

```
src/
├── components/editorial/
│   ├── EditorialHeader.tsx
│   ├── EditorialNav.tsx
│   ├── EditorialFooter.tsx
│   ├── SearchOverlay.tsx
│   ├── SearchInput.tsx
│   ├── SearchResults.tsx
│   ├── editorial-nav-config.ts
│   ├── HeroFeatureSection.tsx
│   ├── SecondaryArticlesGrid.tsx
│   ├── RecentPublicationsSection.tsx
│   ├── ThemeSection.tsx
│   ├── EditorPicksSection.tsx
│   └── ArticleCard.tsx
├── lib/editorial/
│   ├── searchArticles.ts
│   ├── resolveNavHref.ts
│   ├── homeData.ts
│   └── contrast.ts (WCAG utility)
├── hooks/
│   └── useActiveSectionObserver.ts
```

### Bundle Impact Control

- `SearchOverlay` loaded via `next/dynamic` with `{ ssr: false }` — zero impact on initial page load
- All editorial components are client components only where needed (header state, search); home sections are Server Components consuming registry data at build time
- No new heavy dependencies — uses existing `lucide-react` for icons, Tailwind for styling

### Migration Path

1. Add editorial CSS variables to `globals.css` (non-breaking)
2. Create all new `components/editorial/*` and `lib/editorial/*` files
3. Replace header/footer in `(pt)/layout.tsx`
4. Replace home page content in `(pt)/page.tsx`
5. Modify `BlogArticleLayout.tsx` to remove commercial CTA components
6. Update metadata and JSON-LD in home page
7. Verify all existing routes still work (smoke tests)
