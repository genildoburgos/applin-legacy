# Design Document: Template Showcase Improvements

## Overview

This feature redesigns the `ModelosSection` landing page component and introduces a dedicated `/modelos` page. The core goals are:

1. **ModelosSection**: Show fewer, larger template images (1 on mobile, 2 on desktop) with smooth framer-motion transitions instead of the current 3-at-once layout that's too small to read.
2. **Templates Page**: A new `/modelos` route following the `termos/page.tsx` pattern (metadata + RootHeader + main + Footer) with a responsive grid of all 5 templates.
3. **Footer link**: Add a "Modelos" entry to the Produto section.

No new images or registry changes are needed — the existing `TEMPLATE_REGISTRY` and WebP assets are the sole data sources.

## Architecture

```mermaid
graph TD
    subgraph Landing Page
        A[ModelosSection] --> B[useMediaQuery hook]
        A --> C[TEMPLATE_REGISTRY]
        A --> D[framer-motion AnimatePresence]
    end

    subgraph Templates Page /modelos
        E[ModelosPage] --> F[RootHeader]
        E --> G[TemplateGrid]
        E --> H[Footer]
        G --> C
    end

    subgraph Footer
        H --> I["Modelos" link → /modelos]
    end
```

The architecture is straightforward — two page-level components consuming the same registry, plus a minor Footer addition.

## Components and Interfaces

### 1. `useMediaQuery` Hook (new)

**Path:** `apps/front/src/hooks/useMediaQuery.ts`

A lightweight hook to detect viewport breakpoints at runtime. Needed because the carousel's `VISIBLE_COUNT` must change dynamically (1 vs 2) and framer-motion needs to know the count for animation keys.

```typescript
// apps/front/src/hooks/useMediaQuery.ts
export function useMediaQuery(query: string): boolean;
```

**Usage in ModelosSection:**
```typescript
const isMd = useMediaQuery("(min-width: 768px)");
const visibleCount = isMd ? 2 : 1;
```

**Implementation approach:**
- Uses `window.matchMedia` with an event listener
- Returns `false` during SSR (safe default for mobile-first)
- Cleans up listener on unmount

### 2. `ModelosSection` (redesigned)

**Path:** `apps/front/src/components/landing/ModelosSection.tsx`

Key changes from current implementation:

| Aspect | Current | New |
|--------|---------|-----|
| Visible count | Fixed 3 | 1 (mobile) / 2 (desktop) |
| Grid | `grid-cols-3` | `grid-cols-1 md:grid-cols-2` |
| Image source | `largePath` | `largePath` (unchanged) |
| Animation | None (instant swap) | `AnimatePresence` + `motion.div` |
| Navigation | Arrows + dots | Arrows + dots (same pattern) |
| Dot count | 5 (one per template) | `Math.ceil(total / visibleCount)` groups |

**Component structure:**
```tsx
<section>
  <div> {/* heading + subtitle */} </div>
  <div className="relative">
    <Button onClick={goPrev} /> {/* left arrow */}
    <AnimatePresence mode="wait">
      <motion.div key={startIndex} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleModels.map(model => (
          <TemplateCard model={model} />
        ))}
      </motion.div>
    </AnimatePresence>
    <Button onClick={goNext} /> {/* right arrow */}
  </div>
  <DotIndicators />
  <CTAButton href="/cadastro" />
</section>
```

**Navigation logic:**
- `startIndex` advances by `visibleCount` (not 1) to show the next "page" of templates
- Wrapping uses modular arithmetic: `(startIndex + visibleCount) % total`
- Dot count: `Math.ceil(TEMPLATE_REGISTRY.length / visibleCount)`
- Clicking dot `i` sets `startIndex = i * visibleCount`

**Animation:**
- `AnimatePresence mode="wait"` ensures exit completes before enter
- `motion.div` with `initial={{ opacity: 0, x: 40 }}`, `animate={{ opacity: 1, x: 0 }}`, `exit={{ opacity: 0, x: -40 }}`
- Duration: 0.3s with `ease` easing

### 3. `ModelosPage` (new)

**Path:** `apps/front/src/app/modelos/page.tsx`

Follows the exact pattern of `termos/page.tsx`:

```tsx
// Server component (no "use client")
import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import { TEMPLATE_REGISTRY } from "@/lib/template-registry";

export const metadata: Metadata = {
  title: "Modelos de Currículo | Applin",
  description: "Explore nossos modelos profissionais de currículo...",
};

export default function ModelosPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-6xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        {/* Heading + intro */}
        {/* CTA top */}
        {/* Template grid */}
        {/* CTA bottom */}
      </main>
      <Footer />
    </div>
  );
}
```

**Grid layout:**
```tsx
<div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-2">
  {TEMPLATE_REGISTRY.map(template => (
    <TemplateCard key={template.id} template={template} showTags />
  ))}
</div>
```

- 1 column on mobile (`< 768px`)
- 2 columns on tablet/desktop (`≥ 768px`)
- Uses `largePath` images with `next/image` and explicit `width={800}` / `height={1131}` (A4 ratio)

**Template card on this page:**
- Large image (fills column width)
- Template name (`displayName`)
- Description
- Tags rendered as small badges/chips

### 4. `Footer` (updated)

**Path:** `apps/front/src/components/layout/Footer.tsx`

Single change — add one `<li>` to the Produto section:

```tsx
<li>
  <Link href="/modelos" className="transition-colors duration-300 hover:text-primary">
    Modelos
  </Link>
</li>
```

Placed after "Criar Conta" in the existing list, using identical styling.

## Data Models

No new data models are introduced. The feature relies entirely on the existing `TemplateEntry` interface:

```typescript
interface TemplateEntry {
  id: string;
  displayName: string;
  description: string;
  thumbnailPath: string;  // 400×566px (not used in this feature)
  largePath: string;      // 800×1131px (used for both components)
  tags?: string[];
}
```

**Image dimensions:**
- `largePath`: 800×1131px (A4 ratio ≈ 0.707)
- Aspect ratio in CSS: `aspect-[800/1131]` or approximately `aspect-[4/5.66]`

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Carousel navigation wrapping is correct

*For any* starting index and any sequence of next/prev navigation actions, the resulting `startIndex` SHALL always be a valid index within `[0, TEMPLATE_REGISTRY.length)`, computed using modular arithmetic. Specifically, for any `startIndex` at position `p`, advancing by `visibleCount` should yield `(p + visibleCount) % total`, and clicking dot `i` should yield `i * visibleCount`.

**Validates: Requirements 2.3, 2.5**

### Property 2: Visible templates display correct metadata in ModelosSection

*For any* template that is currently visible in the ModelosSection carousel (determined by `startIndex` and `visibleCount`), the rendered output SHALL contain that template's `displayName` and `description` from the registry.

**Validates: Requirements 3.4**

### Property 3: Templates page renders all registry entries with full metadata

*For any* set of templates in `TEMPLATE_REGISTRY`, the `/modelos` page SHALL render exactly `TEMPLATE_REGISTRY.length` template cards, and each card SHALL contain the corresponding template's `displayName`, `description`, and all `tags`.

**Validates: Requirements 5.1, 5.6**

## Error Handling

This feature is purely presentational with no API calls or user input, so error scenarios are minimal:

| Scenario | Handling |
|----------|----------|
| `TEMPLATE_REGISTRY` is empty | ModelosSection and Templates Page render no cards; no crash. Navigation buttons hidden when no items exist. |
| Image fails to load | `next/image` shows broken image placeholder. Consider adding `onError` fallback or a CSS background color on the container. |
| SSR mismatch for `useMediaQuery` | Hook returns `false` on server (mobile-first default). Client hydration corrects it. Use `suppressHydrationWarning` on the grid container or ensure initial render matches server output. |
| JavaScript disabled | The carousel won't navigate, but the initial set of templates (first 1-2) will still be visible as static content. The `/modelos` page is a server component and works without JS. |

## Testing Strategy

### Unit Tests (example-based)

- **ModelosSection rendering**: Verify heading, subtitle, CTA button with correct href, arrow buttons present
- **Footer link**: Verify "Modelos" link exists in Produto section with `href="/modelos"`
- **Templates Page structure**: Verify RootHeader, Footer, main element, metadata export
- **Image sources**: Verify `largePath` is used (not `thumbnailPath`)
- **Responsive classes**: Verify correct Tailwind grid classes are applied

### Property-Based Tests

Property-based testing is applicable here for the navigation logic (pure function with modular arithmetic) and the data rendering guarantees.

**Library:** `fast-check` (standard PBT library for TypeScript/JavaScript)

**Configuration:** Minimum 100 iterations per property test.

**Tag format:** `Feature: template-showcase-improvements, Property {number}: {property_text}`

| Property | What to generate | What to assert |
|----------|-----------------|----------------|
| 1: Navigation wrapping | Random `startIndex` ∈ [0, total), random `visibleCount` ∈ {1, 2}, random sequence of next/prev/dot actions | Result index always in [0, total), matches modular arithmetic formula |
| 2: Visible templates metadata | Random `startIndex`, render ModelosSection | All visible cards contain correct `displayName` and `description` |
| 3: All templates rendered | Random registry (array of TemplateEntry), render page | Card count equals registry length, each card contains name + description + tags |

### Visual / Manual Tests

- Verify legibility of template text at rendered sizes on mobile and desktop
- Verify framer-motion animation smoothness
- Verify responsive breakpoint transitions
