# Design Document: Template Mockup Generation

## Overview

This feature replaces the current low-quality JPG images and hand-coded CSS mini-previews with high-quality WebP screenshots generated from the real Handlebars HTML templates. A standalone Playwright-based Node.js script compiles each template with realistic mock data, renders it in a headless Chromium browser simulating an A4 page, and captures screenshots in two sizes (thumbnail ~400px, large ~800px).

The generated images are consumed by two frontend components:
- **TemplatePickerModal** — uses thumbnails in the selection list and large images for the preview pane
- **ModelosSection** — uses large images in the landing page carousel

A centralized **Template Registry** module provides a single source of truth for template metadata (names, descriptions, image paths), eliminating duplicated template arrays across components.

### Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Script location | `scripts/generate-mockups/` at workspace root | Needs access to both API templates (source) and frontend public dir (output) |
| Strategy instantiation | Direct `new XStrategy()` | Strategies have no constructor dependencies despite `@Injectable()` decorator |
| Handlebars helpers | None needed | Templates use only built-in Handlebars features (`#if`, `#each`, `#unless`, `@first`) |
| Image format | WebP | Superior compression vs JPG; native browser support; Next.js Image optimizes further |
| Registry location | `apps/front/src/lib/template-registry.ts` | Colocated with frontend consumers; importable by any component |
| Package manager | npm (matches `apps/api/package-lock.json`) | Consistent with existing monorepo tooling |

## Architecture

```mermaid
graph TD
    subgraph "Build-time (scripts/generate-mockups/)"
        A[generate.ts] --> B[Load Mock Data]
        A --> C[Import Strategy Classes]
        A --> D[Read .template.html files]
        C --> E[strategy.buildView(mockData)]
        E --> F[Handlebars.compile(template)(viewData)]
        F --> G[Wrap HTML in A4 page shell]
        G --> H[Playwright renders in Chromium]
        H --> I[Screenshot → WebP thumb]
        H --> J[Screenshot → WebP large]
        I --> K[apps/front/public/images/templates/]
        J --> K
    end

    subgraph "Frontend Runtime"
        L[template-registry.ts] --> M[TemplatePickerModal]
        L --> N[ModelosSection]
        K --> M
        K --> N
    end
```

### Data Flow

1. **Build-time**: `generate.ts` reads template HTML files from `apps/api/src/infrastructure/renderer/template-engine/templates/`, instantiates each strategy class, calls `buildView(mockData)` to get the view object, compiles the Handlebars template, and produces a full HTML string.

2. **Rendering**: The HTML is wrapped in a page shell that simulates an A4 page (210mm × 297mm) on a neutral `#f8f9fa` background with a subtle drop shadow. Playwright loads this HTML, sets the viewport to capture the page at the target resolution, and takes a screenshot in WebP format.

3. **Runtime**: Frontend components import the Template Registry and reference image paths. Next.js Image component handles lazy loading and optimization.

## Components and Interfaces

### 1. Mock Data (`scripts/generate-mockups/mock-data.ts`)

```typescript
import { ResumeData } from '../../apps/api/src/infrastructure/renderer/types/pdf-renderer.types';

export const mockResumeData: ResumeData = {
  name: string;           // Fictional Brazilian name
  title: string;          // Professional title in Portuguese
  email: string;          // Fictional email
  phone_e164: string;     // E.164 format
  phone_display: string;  // Display format
  location: string;       // Brazilian city
  linkedin_url: string;
  github_url: string;
  website_url: string;
  summary: string;        // 2-3 sentences in Portuguese
  skills: ResumeSkillGroup[];    // >= 3 groups
  projects: ResumeProject[];     // >= 2 entries
  experience: ResumeExperience[]; // >= 3 entries
  education: ResumeEducation[];   // >= 2 entries
  languages: ResumeLanguage[];    // >= 2 entries
  certifications: ResumeCertification[]; // >= 2 entries
  template_key: 'harvard';
  lang: 'pt';
  htmlLang: 'pt';
  pdfLabels: PdfSectionLabels;   // Portuguese labels
};
```

### 2. Generation Script (`scripts/generate-mockups/generate.ts`)

```typescript
interface GenerationConfig {
  templates: TemplateDefinition[];
  outputDir: string;
  sizes: { thumb: ViewportSize; large: ViewportSize };
  webpQuality: number;
  pageBackground: string;
}

interface TemplateDefinition {
  id: ResumeTemplateId;
  templatePath: string;   // Path to .template.html
  strategyClass: new () => ITemplateStrategy;
}

interface ViewportSize {
  width: number;
  height: number;
}

// Main entry point
async function generateMockups(config: GenerationConfig): Promise<void>;
```

**Responsibilities:**
- Iterate over all 5 template definitions
- For each template: compile HTML → wrap in page shell → screenshot at both sizes
- Handle errors per-template (log and continue)
- Write output files to `apps/front/public/images/templates/`

### 3. Page Shell Wrapper

The script wraps each compiled template HTML in a minimal page shell that provides:
- A4 page dimensions (210mm × 297mm → 794px × 1123px at 96dpi)
- Light neutral background (`#f8f9fa`)
- Centered white page with subtle box-shadow
- No additional margins that would affect the template layout

```typescript
function wrapInPageShell(templateHtml: string): string;
```

Note: The templates already include their own `<html>`, `<head>`, and `<body>` tags with `@media screen` styles that add background and shadow. The script should use the template HTML directly (it already has the page shell built in via its CSS `@media screen` rules). The Playwright viewport just needs to be sized appropriately.

### 4. Template Registry (`apps/front/src/lib/template-registry.ts`)

```typescript
export interface TemplateEntry {
  id: string;
  displayName: string;
  description: string;
  thumbnailPath: string;
  largePath: string;
  tags?: string[];
}

export const TEMPLATE_REGISTRY: TemplateEntry[] = [
  {
    id: 'harvard',
    displayName: 'Harvard',
    description: 'Clássico, elegante e tradicional',
    thumbnailPath: '/images/templates/harvard-thumb.webp',
    largePath: '/images/templates/harvard-large.webp',
    tags: ['clássico', 'formal', 'ATS'],
  },
  // ... all 5 templates
];

export type { TemplateEntry };
```

### 5. Updated TemplatePickerModal

**Changes from current implementation:**
- Remove all `*Preview()` function components (HarvardPreview, MinimalistPreview, etc.)
- Remove `PREVIEW_COMPONENTS` record
- Replace inline `TEMPLATES` array with import from Template Registry
- Use `next/image` with `thumbnailPath` for the mini-preview in the list
- Use `next/image` with `largePath` for the enlarged preview pane
- Add `onError` handler on Image to show a neutral placeholder on load failure
- Preserve all existing props, dialog behavior, and accessibility

### 6. Updated ModelosSection

**Changes from current implementation:**
- Replace inline `models` array with import from Template Registry
- Update `Image` src to use `largePath` from registry
- Keep existing carousel logic (startIndex, goPrev, goNext, dots)
- Maintain responsive grid classes (`md:grid-cols-2 lg:grid-cols-3`)

## Data Models

### ResumeData (existing — no changes)

The `ResumeData` interface at `apps/api/src/infrastructure/renderer/types/pdf-renderer.types.ts` is the canonical data model. The mock data file creates a single static instance conforming to this interface.

### TemplateEntry (new)

| Field | Type | Description |
|-------|------|-------------|
| `id` | `string` | Template identifier (e.g., `'harvard'`) |
| `displayName` | `string` | Human-readable name |
| `description` | `string` | Short description in Portuguese |
| `thumbnailPath` | `string` | Path to thumbnail WebP relative to public dir |
| `largePath` | `string` | Path to large WebP relative to public dir |
| `tags` | `string[]` (optional) | Categorization tags |

### Output File Structure

```
apps/front/public/images/templates/
├── harvard-thumb.webp
├── harvard-large.webp
├── linkedin-thumb.webp
├── linkedin-large.webp
├── minimalist-thumb.webp
├── minimalist-large.webp
├── modern-thumb.webp
├── modern-large.webp
├── professional-thumb.webp
└── professional-large.webp
```

## Error Handling

| Scenario | Handling |
|----------|----------|
| Template HTML file not found | Log error with template ID and path, skip template, continue with remaining |
| Strategy `buildView()` throws | Log error with template ID and exception message, skip template, continue |
| Handlebars compilation fails | Log error with template ID and compilation error, skip template, continue |
| Playwright screenshot fails | Log error, retry once, then skip template and continue |
| Output directory doesn't exist | Create it recursively before writing |
| Image exceeds file size target | Log warning (non-blocking); quality parameter is fixed, so this is informational |
| Frontend image fails to load | `onError` handler on `<Image>` shows a neutral gray placeholder div |
| Template Registry import fails | Build-time TypeScript error (caught during `next build`) |

The script uses a per-template try/catch pattern:

```typescript
for (const template of config.templates) {
  try {
    await processTemplate(template, config);
    console.log(`✓ ${template.id}`);
  } catch (error) {
    console.error(`✗ ${template.id}: ${error.message}`);
    // Continue with next template
  }
}
```

## Testing Strategy

### Why Property-Based Testing Does Not Apply

This feature consists of:
- A **build script** that performs side effects (file I/O, browser rendering, screenshot capture)
- **Static data files** (mock data, template registry) with fixed content
- **UI component updates** (swapping CSS previews for images)

There are no pure functions with meaningful input variation, no parsers/serializers, and no algorithms where universal properties would hold across a large input space. The input set is fixed (5 templates, 1 mock data object). PBT would not provide value over example-based tests here.

### Unit Tests

| Test | What it verifies |
|------|-----------------|
| Mock data conforms to ResumeData | All required fields present, correct types, minimum entry counts |
| Mock data is in Portuguese | `lang === 'pt'`, `pdfLabels` matches `PDF_SECTION_LABELS['pt']` |
| Template Registry exports all 5 templates | Array length, all IDs present |
| Template Registry paths follow naming convention | Each path matches `/images/templates/{id}-{size}.webp` |
| Template Registry descriptions match spec | Exact string comparison |
| Page shell wrapper produces valid HTML | Contains expected CSS properties |

### Integration Tests

| Test | What it verifies |
|------|-----------------|
| Script compiles all 5 templates without error | Each strategy + Handlebars produces non-empty HTML |
| Script produces 10 output files | File count and naming pattern |
| Output images are valid WebP | File header magic bytes |
| Output images have correct dimensions | Thumbnail ~400px wide, Large ~800px wide, A4 aspect ratio |
| Output images are within size limits | Thumb ≤ 100KB, Large ≤ 300KB |
| Script is idempotent | Two runs produce byte-identical output |
| Script handles missing template gracefully | Remove one template, verify 8 files produced + error logged |

### Component Tests (Frontend)

| Test | What it verifies |
|------|-----------------|
| TemplatePickerModal renders Image elements | No CSS preview components, Image src from registry |
| TemplatePickerModal shows large preview on selection | Clicking template updates preview Image src |
| TemplatePickerModal shows placeholder on image error | Trigger onError, verify placeholder renders |
| TemplatePickerModal preserves dialog behavior | Open/close, selection callback, confirm button |
| ModelosSection renders images from registry | Image src matches registry largePath |
| ModelosSection carousel navigation works | Prev/next buttons update visible models |

### Test Execution

```bash
# Unit + integration tests for the generation script
cd scripts/generate-mockups && npx tsx --test *.test.ts

# Frontend component tests (if test framework is added)
cd apps/front && npx vitest --run
```
