# Design Document — SEO Route & Locale Consolidation

## Overview

Este documento descreve o design técnico para a consolidação de rotas SEO no portal editorial `apps/front-seo`. O objetivo é simplificar a aplicação para servir exclusivamente conteúdo PT-BR, removendo toda infraestrutura de internacionalização (EN/ES), consolidando o hub `/blog` na home (`/`), removendo páginas comerciais com redirecionamentos granulares, e produzindo um sitemap limpo com apenas URLs canônicas ativas.

**Escopo:**
- Redirect Engine: `next.config.ts` — redirecionamentos 301 para rotas comerciais e hub /blog
- Route Handlers: Next.js App Router — 404 para EN/ES, 410 para LPs
- Sitemap Generator: `src/app/sitemap.ts` — apenas URLs canônicas PT-BR com status 200
- Locale Cleanup: Remoção de tipos, configs e componentes EN/ES
- Canonical Strategy: Deduplicação de busca via `<link rel="canonical">`
- Validação: Scripts pré-deploy para baseline e detecção de cadeias de redirect

**Não-escopo:**
- `apps/front/` (app transacional em `app.applin.com.br`) permanece intocado
- Conteúdo dos artigos em si (MDX/Markdown) não é alterado
- Infra de deploy (Vercel) não muda

---

## Architecture

### High-Level System Diagram

```mermaid
graph TB
    subgraph "Portal Editorial (apps/front-seo)"
        RC[next.config.ts<br/>Redirect Engine]
        MW[middleware.ts<br/>EN/ES → 404 catch-all]
        AR[App Router<br/>(pt) group]
        SM[sitemap.ts<br/>Sitemap Generator]
        RM[route-matrix.ts<br/>URL Matrix Generator]
    end

    subgraph "Content Layer"
        REG[registry.generated.ts<br/>Blog Registry]
        CFG[config.ts<br/>Locale Config PT-BR only]
    end

    subgraph "External"
        GSC[Google Search Console]
        VER[Vercel CDN]
        BOT[Search Engine Crawlers]
    end

    BOT -->|GET /blog| RC
    RC -->|301 → /| VER
    BOT -->|GET /en/*| MW
    MW -->|404| VER
    BOT -->|GET /lp/*| AR
    AR -->|410 Gone| VER
    BOT -->|GET /blog/slug| AR
    AR -->|200| VER
    BOT -->|GET /sitemap.xml| SM
    SM --> REG
    SM --> CFG
    RM --> REG
    RM --> GSC
```

### Redirect Flow Decision Tree

```mermaid
flowchart TD
    A[Incoming Request] --> B{Path starts with /en/ or /es/?}
    B -->|Yes| C[Return 404]
    B -->|No| D{Path = /blog?}
    D -->|Yes| E[301 → /]
    D -->|No| F{Path in commercial redirects?}
    F -->|Yes| G[301 → destination per-route]
    F -->|No| H{Path starts with /lp/?}
    H -->|Yes| I[410 Gone]
    H -->|No| J{Path = /blog/slug with published article?}
    J -->|Yes| K[200 — Serve article]
    J -->|No| L{Path is institutional /ajuda, /termos, etc.?}
    L -->|Yes| M[200 — Serve page]
    L -->|No| N[404 Not Found]
```

---

## Components and Interfaces

### 1. Redirect Engine (`next.config.ts`)

**Responsabilidade:** Declarar todos os redirecionamentos 301 permanentes no build time.

```typescript
// next.config.ts — redirects() section
interface RedirectRule {
  source: string;
  destination: string;
  permanent: boolean;
  has?: Array<{ type: 'query'; key: string; value?: string }>;
}

// Commercial redirects
const commercialRedirects: RedirectRule[] = [
  { source: '/blog', destination: '/', permanent: true },
  { source: '/blog/', destination: '/', permanent: true },
  { source: '/precos', destination: 'https://app.applin.com.br', permanent: true },
  { source: '/curriculo-com-ia', destination: '/blog/curriculo-com-ia', permanent: true },
  { source: '/modelos', destination: '/blog/curriculo-simples-pronto', permanent: true },
  { source: '/lp/template-gratis', destination: '/blog/curriculo-com-ia', permanent: true },
  { source: '/lp/template-gratis-obrigado', destination: '/blog/curriculo-com-ia', permanent: true },
];

// EN/ES article redirects (generated from URL Matrix)
const internationalRedirects: RedirectRule[] = generateInternationalRedirects();
```

**Decisão de design:** Usar `redirects()` do Next.js (executado na edge pela Vercel) para redirecionamentos 301. Não usar middleware para 301s pois `redirects()` é mais performático e cacheable pela CDN.

### 2. EN/ES Route Blocker (`src/middleware.ts` ou catch-all route)

**Responsabilidade:** Retornar 404 para qualquer rota sob `/en/` ou `/es/` que não tenha redirect 301 explícito.

```typescript
// Opção A: middleware.ts (preferida por performance)
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === '/en' || pathname.startsWith('/en/') ||
      pathname === '/es' || pathname.startsWith('/es/')) {
    return NextResponse.rewrite(new URL('/not-found', request.url), { status: 404 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/en/:path*', '/es/:path*'],
};
```

**Decisão de design:** Middleware é preferido sobre catch-all routes pois intercepta antes do routing, evitando qualquer renderização desnecessária. O matcher limita a execução apenas aos prefixos EN/ES.

### 3. LP Gone Handler (`src/app/(pt)/lp/[...slug]/route.ts`)

**Responsabilidade:** Retornar HTTP 410 Gone para todas as rotas sob `/lp/` não cobertas por redirects.

```typescript
// src/app/(pt)/lp/[...slug]/route.ts
import { NextResponse } from 'next/server';

export async function GET() {
  return new NextResponse('Gone', { status: 410 });
}
```

**Decisão de design:** Usar Route Handler (não page) para evitar renderização de HTML/React. 410 sinaliza ao Google que o recurso foi intencionalmente removido, diferente de 404 (não encontrado).

### 4. Sitemap Generator (`src/app/sitemap.ts`)

**Responsabilidade:** Gerar sitemap contendo exclusivamente URLs canônicas PT-BR com status 200.

```typescript
// src/app/sitemap.ts
import type { MetadataRoute } from 'next';
import { getPublishedBlogPosts, getBlogPostUrl } from '@/lib/seo/blog';

const SITE_URL = 'https://applin.com.br';
const INDEXABLE_INSTITUTIONAL = ['/ajuda', '/termos', '/privacidade', '/reembolso'] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const blogPosts = getPublishedBlogPosts('pt-BR');
  
  return [
    // Home
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    // Institutional pages
    ...INDEXABLE_INSTITUTIONAL.map(path => ({
      url: `${SITE_URL}${path}`,
      changeFrequency: 'monthly' as const,
      priority: 0.3,
    })),
    // Published PT-BR articles
    ...blogPosts.map(post => ({
      url: `${SITE_URL}${getBlogPostUrl(post)}`,
      ...(post.updatedAt ? { lastModified: post.updatedAt } : {}),
      changeFrequency: 'monthly' as const,
      priority: 0.65,
    })),
  ];
}
```

### 5. URL Matrix Generator (`scripts/generate-url-matrix.ts`)

**Responsabilidade:** Produzir a URL Matrix documentando o destino de cada URL removida.

```typescript
// scripts/generate-url-matrix.ts
interface UrlMatrixEntry {
  sourceUrl: string;
  sourceLocale: 'en-US' | 'es-ES' | 'pt-BR';
  articleId: string | null;
  destinationUrl: string; // empty for 410
  httpCode: 301 | 410;
  justification: 'equivalente PT publicado' | 'sem equivalente PT' | 'equivalente PT em rascunho';
}

function generateUrlMatrix(registry: BlogPost[]): UrlMatrixEntry[] { ... }
function generateCommercialMatrix(): UrlMatrixEntry[] { ... }
```

### 6. Locale Config (simplified `src/content/blog/config.ts`)

**Responsabilidade:** Definir configuração fixa PT-BR sem variantes internacionais.

```typescript
// After consolidation
export const BLOG_LOCALE_CONFIG = {
  'pt-BR': {
    routePrefix: '',
    hubPath: '/blog',
    hreflang: 'pt-BR',
    openGraphLocale: 'pt_BR',
    uiLocale: 'pt',
    isDefault: true,
  },
} as const;

export type BlogLocale = 'pt-BR'; // literal type, no union
```

### 7. Route Locale (simplified `src/lib/seo/route-locale.ts`)

```typescript
// After consolidation — simplified to fixed PT-BR
export type RouteHtmlLang = 'pt-BR';
export type RouteUiLanguage = 'pt';

export function getRouteHtmlLang(_pathname: string): RouteHtmlLang {
  return 'pt-BR';
}

export function getRouteUiLanguage(_pathname: string): RouteUiLanguage {
  return 'pt';
}

export function isBlogRoute(pathname: string): boolean {
  return pathname === '/blog' || pathname.startsWith('/blog/');
}
```

### 8. Canonical Deduplication (Home page metadata)

**Responsabilidade:** Garantir que URLs com `?q=` sempre referenciem a canonical sem parâmetros.

```typescript
// src/app/(pt)/page.tsx — metadata export
export const metadata: Metadata = {
  metadataBase: new URL('https://applin.com.br'),
  alternates: { canonical: '/' },
  // ...
};
```

A tag `<link rel="canonical" href="https://applin.com.br/" />` será renderizada pelo Next.js automaticamente para qualquer variação de query string, pois o canonical é declarado como path fixo `/`.

### 9. Pre-deploy Validation Scripts

```typescript
// scripts/validate-redirects.ts
interface ValidationResult {
  url: string;
  hops: number;
  finalStatus: number;
  finalUrl: string;
  pass: boolean;
}

async function validateRedirectChains(redirects: RedirectRule[]): Promise<ValidationResult[]> { ... }

// scripts/validate-internal-links.ts
interface BrokenLink {
  file: string;
  line: number;
  href: string;
  reason: 'points-to-redirect' | 'points-to-removed';
}

function findBrokenInternalLinks(redirectSources: string[]): BrokenLink[] { ... }
```

### 10. Build-time Redirect Target Validation

```typescript
// scripts/validate-redirect-targets.ts (runs during build)
import { BLOG_ARTICLES } from '@/content/blog/registry.generated';

const REQUIRED_SLUGS = ['curriculo-com-ia', 'curriculo-simples-pronto'];

function validateRedirectTargets(): void {
  const publishedSlugs = new Set(
    BLOG_ARTICLES
      .flatMap(a => Object.entries(a.translations))
      .filter(([locale, t]) => locale === 'pt-BR' && t?.status === 'published')
      .map(([_, t]) => t!.slug)
  );
  
  for (const slug of REQUIRED_SLUGS) {
    if (!publishedSlugs.has(slug)) {
      throw new Error(`Build failed: redirect target /blog/${slug} not found in published articles`);
    }
  }
}
```

---

## Data Models

### URL Matrix Schema

```typescript
interface UrlMatrixEntry {
  sourceUrl: string;           // e.g., "/en/blog/ai-resume-writing"
  sourceLocale: 'en-US' | 'es-ES' | 'pt-BR';
  articleId: string | null;    // e.g., "ai-resume-writing" or null for commercial
  destinationUrl: string;      // e.g., "/blog/curriculo-com-ia" or "" for 410
  httpCode: 301 | 410;
  justification: string;       // reason for the decision
}
```

### Redirect Configuration (next.config.ts)

```typescript
interface NextRedirect {
  source: string;
  destination: string;
  permanent: boolean;
  basePath?: false;   // required for external redirects (app.applin.com.br)
}
```

### Simplified Locale Types

| Before | After |
|--------|-------|
| `RouteHtmlLang = "pt-BR" \| "en-US" \| "es-ES"` | `RouteHtmlLang = "pt-BR"` |
| `RouteUiLanguage = "pt" \| "en" \| "es"` | `RouteUiLanguage = "pt"` |
| `BlogLocale = "pt-BR" \| "en-US" \| "es-ES"` | `BlogLocale = "pt-BR"` |
| `BlogHreflang = "pt-BR" \| "en" \| "es"` | Removed (não necessário com locale único) |
| `BLOG_LOCALES = ["pt-BR", "en-US", "es-ES"]` | `BLOG_LOCALES = ["pt-BR"]` |

### Sitemap Entry Schema

```typescript
interface SitemapEntry {
  url: string;                  // always prefixed with https://applin.com.br
  lastModified?: string;        // ISO 8601 from post.updatedAt, or omitted
  changeFrequency: 'weekly' | 'monthly';
  priority: number;
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Blog hub redirect discards query parameters

*For any* query string `qs` (including empty), when a request is made to `/blog?${qs}`, the Redirect Engine SHALL respond with HTTP 301 pointing to `/` without any query parameters in the Location header.

**Validates: Requirements 1.1**

### Property 2: Published slugs serve 200, unknown slugs serve 404

*For any* slug string `s`, if `s` exists in the set of published PT-BR article slugs, then GET `/blog/${s}` SHALL return HTTP 200; otherwise GET `/blog/${s}` SHALL return HTTP 404.

**Validates: Requirements 1.2, 1.3**

### Property 3: Article JSON-LD contains no /blog hub references and maintains correct @type

*For any* published PT-BR blog post, the generated JSON-LD structured data SHALL have `@type` equal to `"BlogPosting"` or `"Article"`, and SHALL NOT contain any field value (`@id`, `url`, `mainEntityOfPage`, `isPartOf`) that equals or contains the path `/blog` without a trailing slug.

**Validates: Requirements 1.5, 1.7**

### Property 4: Article breadcrumbs follow consolidated format

*For any* published PT-BR blog post with category `C` and title `T`, the rendered breadcrumb SHALL output exactly the structure: link to `/` labeled "Início" → link to section `C` → text `T`, with no reference to `/blog` as an intermediate breadcrumb item.

**Validates: Requirements 1.4**

### Property 5: International article URL resolution

*For any* EN/ES blog article entry in the registry: if a published PT-BR translation exists for the same `articleId`, the redirect engine SHALL respond with HTTP 301 to `/blog/{pt-slug}`; if no published PT-BR translation exists, the response SHALL be HTTP 410 Gone.

**Validates: Requirements 3.2, 3.3**

### Property 6: No redirect chains exceed 1 hop

*For any* redirect rule defined in `next.config.ts`, following the redirect from source to destination SHALL reach an HTTP 200 response in at most 1 hop (the redirect itself). No redirect destination SHALL itself be a source of another redirect.

**Validates: Requirements 3.6, 7.4**

### Property 7: All /lp/ paths return 410 Gone

*For any* path string `s` such that the full path is `/lp/${s}` and `/lp/${s}` is not explicitly redirected (301) in `next.config.ts`, the response SHALL be HTTP 410 Gone.

**Validates: Requirements 4.6, 4.7**

### Property 8: Commercial redirects preserve query strings

*For any* commercial redirect rule (source → destination) and *for any* non-empty query string `qs`, when the request is made to `${source}?${qs}`, the Location header in the 301 response SHALL contain `${destination}?${qs}` (or `${destination}` if `qs` is empty).

**Validates: Requirements 4.9**

### Property 9: Sitemap URL membership invariant

*For any* URL `u` present in the generated sitemap output: `u` SHALL start with `https://applin.com.br`, SHALL NOT contain the `?` character, SHALL NOT contain path segments `/en/` or `/es/`, SHALL NOT match any removed commercial route (`/precos`, `/modelos`, `/curriculo-com-ia`, `/lp/*`), SHALL NOT be `https://applin.com.br/blog` (without slug), and `u` SHALL be unique within the sitemap (no duplicates). Additionally, the total count of URLs SHALL NOT exceed 1000.

**Validates: Requirements 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.10, 5.11, 6.2**

### Property 10: Sitemap lastModified derived from article updatedAt

*For any* published PT-BR blog post in the sitemap: if the post has a non-empty `updatedAt` field, the sitemap entry SHALL have `lastModified` equal to that value in ISO 8601 format; if the post does NOT have `updatedAt`, the sitemap entry SHALL omit `lastModified` entirely (no synthetic date).

**Validates: Requirements 5.7, 5.8, 5.9**

### Property 11: No international locale signals in rendered output

*For any* page rendered by the Portal Editorial, the HTML output SHALL NOT contain `<link rel="alternate" hreflang="en"...>`, `<link rel="alternate" hreflang="es"...>`, or `<link rel="alternate" hreflang="x-default"...>` tags. Additionally, no `generateMetadata` or `metadata` export SHALL return an `alternates.languages` object containing keys `"en"`, `"es"`, or `"x-default"`.

**Validates: Requirements 2.5, 2.6, 2.7**

### Property 12: Search canonical deduplication

*For any* query parameter value `q`, when the home page is rendered with URL `/?q=${q}`, the HTML SHALL contain `<link rel="canonical" href="https://applin.com.br/" />` and SHALL NOT contain `<meta name="robots" content="noindex">`.

**Validates: Requirements 6.1, 6.3, 6.5**

---

## Error Handling

### Build-time Errors

| Scenario | Behavior |
|----------|----------|
| Redirect target slug not found in published registry | Build fails with descriptive error listing missing slug |
| TypeScript compilation error from type changes | Build fails — CI catches regression |
| URL Matrix references article that no longer exists | Matrix generator logs warning, marks entry as "artigo removido" |

### Runtime Errors

| Scenario | Behavior |
|----------|----------|
| Unknown path under `/blog/` | 404 Not Found (standard Next.js not-found page) |
| Unknown path under `/en/` or `/es/` | 404 via middleware rewrite |
| Unknown path under `/lp/` | 410 Gone via catch-all route handler |
| Sitemap generation fails (registry corrupt) | Build fails — no partial sitemap deployed |

### Pre-deploy Script Errors

| Scenario | Behavior |
|----------|----------|
| Search Console API connection failure | Log error with URL, mark entry as "status: erro de conexão", continue with remaining URLs |
| HTTP HEAD timeout on inventory URL | Mark entry as "status: timeout", continue |
| Redirect chain detected (2+ hops) | Report as FAIL in validation output, exit with non-zero code |
| Broken internal link detected | Report file/line/href in output, exit with non-zero code |

---

## Testing Strategy

### Unit Tests (Vitest)

Testes unitários focados em exemplos específicos e edge cases:

- Redirect configuration contains expected entries (snapshot test)
- Specific commercial redirects resolve to correct destinations
- Institutional routes (`/ajuda`, `/termos`, etc.) remain in indexable set
- Locale config contains only `pt-BR`
- `getRouteHtmlLang()` always returns `"pt-BR"`
- `isBlogRoute()` correctly identifies blog paths without EN/ES variants
- JSON-LD builder output for home page contains `CollectionPage` + `WebSite`
- Build-time target validation throws for missing slugs

### Property-Based Tests (Vitest + fast-check)

**Library:** [fast-check](https://github.com/dubzzz/fast-check) — the standard PBT library for TypeScript/JavaScript.

**Configuration:** Minimum 100 iterations per property test (`numRuns: 100`).

Each property test maps directly to a correctness property above:

| Property | Test Description | Generator Strategy |
|----------|-----------------|-------------------|
| 1 | Blog hub redirect strips query params | `fc.webQueryParameters()` |
| 2 | Slug membership determines status code | `fc.oneof(fc.constantFrom(...publishedSlugs), fc.string())` |
| 3 | JSON-LD no /blog references | `fc.constantFrom(...publishedPosts)` |
| 4 | Breadcrumb format | `fc.constantFrom(...publishedPosts)` |
| 5 | International URL resolution | `fc.constantFrom(...internationalEntries)` |
| 6 | No redirect chains | `fc.constantFrom(...allRedirects)` |
| 7 | /lp/ paths return 410 | `fc.stringMatching(/^[a-z0-9-]+$/)` |
| 8 | Query string preservation | `fc.tuple(fc.constantFrom(...commercialSources), fc.webQueryParameters())` |
| 9 | Sitemap membership invariant | `fc.constantFrom(...sitemapUrls)` |
| 10 | lastModified from updatedAt | `fc.constantFrom(...publishedPosts)` |
| 11 | No locale signals | `fc.constantFrom(...allPages)` |
| 12 | Canonical deduplication | `fc.unicodeString()` |

**Tag format:** Each test is tagged with a comment:
```typescript
// Feature: seo-route-locale-consolidation, Property 9: Sitemap URL membership invariant
```

### Integration Tests

- Full `npm run build` succeeds with no TypeScript errors
- Generated sitemap XML is valid and parseable
- URL Matrix CSV/MD is generated with correct columns
- Pre-deploy validation script detects intentionally introduced chain

### Smoke Tests

- `BLOG_LOCALE_CONFIG` has exactly 1 key (`"pt-BR"`)
- EN/ES draft/manifest files do not exist on disk
- `robots.txt` does not contain `Disallow` for `?q=`
- No files in `apps/front/` are modified (git diff check in CI)
- Build output has zero TypeScript errors

### Test Execution

```bash
# Unit + Property tests (single pass)
npm run test -- --run

# Build validation (includes type checking)
npm run build

# Pre-deploy validation (separate script)
npx tsx scripts/validate-redirects.ts
npx tsx scripts/validate-internal-links.ts
```
