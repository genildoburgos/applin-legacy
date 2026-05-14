# Implementation Plan: Template Mockup Generation

## Overview

Replace low-quality JPG images and hand-coded CSS mini-previews with high-quality WebP screenshots generated from the real Handlebars HTML templates. Implementation follows a bottom-up approach: mock data → generation script → template registry → frontend component updates.

## Tasks

- [x] 1. Create mock resume data file
  - [x] 1.1 Create `scripts/generate-mockups/mock-data.ts` with a static `ResumeData` object
    - Import `ResumeData` and `PDF_SECTION_LABELS` from `../../apps/api/src/infrastructure/renderer/types/pdf-renderer.types`
    - Populate all fields with fictional Brazilian Portuguese content (fictional name, title, email, phone, location, linkedin, github, website)
    - Include summary (2-3 sentences in Portuguese)
    - Include at least 3 skill groups, 3 experience entries, 2 education entries, 2 projects, 2 languages, 2 certifications
    - Set `lang: 'pt'`, `htmlLang: 'pt'`, `template_key: 'harvard'`
    - Set `pdfLabels` to `PDF_SECTION_LABELS['pt']`
    - Ensure all personal information is fictional and does not correspond to any real person
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5_

- [x] 2. Create the mockup generation script
  - [x] 2.1 Initialize `scripts/generate-mockups/` with `package.json` and `tsconfig.json`
    - Create `scripts/generate-mockups/package.json` with dependencies: `playwright`, `handlebars`, `typescript`, `tsx`
    - Create `scripts/generate-mockups/tsconfig.json` configured for Node.js with ESM or CommonJS as appropriate
    - Add a `generate` script entry (e.g., `"generate": "npx tsx generate.ts"`)
    - _Requirements: 2.9_

  - [x] 2.2 Implement `scripts/generate-mockups/generate.ts` main script
    - Import all 5 strategy classes directly (HarvardStrategy, LinkedinStrategy, MinimalistStrategy, ModernStrategy, ProfessionalStrategy) and instantiate with `new`
    - Import `Handlebars` and `fs` for template compilation
    - Read each `.template.html` file from `apps/api/src/infrastructure/renderer/template-engine/templates/`
    - For each template: call `strategy.buildView(mockData)`, compile Handlebars template, produce full HTML string
    - Launch Playwright Chromium, set viewport to capture A4 page at target resolutions
    - Capture two screenshots per template: thumbnail (~400px width, A4 aspect ratio height) and large (~800px width, A4 aspect ratio height)
    - Save as WebP with quality 80-90 to `apps/front/public/images/templates/`
    - Use naming pattern `{template_id}-thumb.webp` and `{template_id}-large.webp`
    - Ensure output directory exists (create recursively if needed)
    - Wrap each template processing in try/catch: log error and continue on failure
    - Log success/failure per template to console
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.10, 2.11_

  - [x] 2.3 Add root-level npm script to run the generator
    - Add a script in the root `package.json` (or `scripts/generate-mockups/package.json`) so the script is executable via a single command (e.g., `npm run generate:mockups`)
    - _Requirements: 2.9_

- [x] 3. Run the generation script and verify output
  - Run the script to produce all 10 WebP files in `apps/front/public/images/templates/`
  - Verify 10 files are created with correct naming pattern
  - Verify images are valid WebP, thumbnails ~400px wide, large ~800px wide
  - Verify file sizes are within targets (thumb ≤ 100KB, large ≤ 300KB)
  - Ensure all tests pass, ask the user if questions arise.
  - _Requirements: 2.8, 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 4. Create the Template Registry
  - [x] 4.1 Create `apps/front/src/lib/template-registry.ts`
    - Export `TemplateEntry` interface with fields: `id`, `displayName`, `description`, `thumbnailPath`, `largePath`, `tags?`
    - Export `TEMPLATE_REGISTRY` array with all 5 templates
    - Use exact descriptions from requirements: minimalist="Limpo, direto e ideal para ATS", harvard="Clássico, elegante e tradicional", professional="Estruturado para perfis corporativos", linkedin="Visual moderno com destaque lateral", modern="Design atual com mais presença visual"
    - Set `thumbnailPath` to `/images/templates/{id}-thumb.webp` and `largePath` to `/images/templates/{id}-large.webp`
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

- [x] 5. Update TemplatePickerModal to use real images
  - [x] 5.1 Refactor `apps/front/src/components/curriculos/TemplatePickerModal.tsx`
    - Remove all `*Preview()` function components (HarvardPreview, MinimalistPreview, ProfessionalPreview, LinkedinPreview, ModernPreview)
    - Remove `PREVIEW_COMPONENTS` record
    - Replace inline `TEMPLATES` array with import from `@/lib/template-registry` (`TEMPLATE_REGISTRY`)
    - Import `Image` from `next/image`
    - In the template list: replace the CSS mini-preview div with `<Image>` using `thumbnailPath` from registry, set appropriate width/height attributes
    - In the large preview pane: replace `<SelectedPreview />` with `<Image>` using `largePath` from registry
    - Add `onError` handler on Image components to show a neutral gray placeholder div on load failure
    - Preserve all existing props (`open`, `onOpenChange`, `selectedTemplate`, `onSelect`), dialog behavior, confirm button, and accessibility
    - Use template `displayName` and `description` from registry
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6_

- [x] 6. Update ModelosSection to use Template Registry
  - [x] 6.1 Refactor `apps/front/src/components/landing/ModelosSection.tsx`
    - Replace inline `models` array with import from `@/lib/template-registry` (`TEMPLATE_REGISTRY`)
    - Update `Image` src to use `largePath` from registry entries
    - Update `alt` text to use `displayName` from registry
    - Update description text to use `description` from registry
    - Keep existing carousel logic (startIndex, goPrev, goNext, dots, VISIBLE_COUNT)
    - Maintain responsive grid classes (`md:grid-cols-2 lg:grid-cols-3`)
    - Preserve mobile navigation buttons and dot indicators
    - Set appropriate `width` and `height` on Image component (replace `fill` with explicit dimensions or keep `fill` with proper sizing)
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 7.1, 7.2, 7.3_

- [x] 7. Final checkpoint
  - Ensure the frontend builds without errors (`next build` or equivalent)
  - Verify TemplatePickerModal renders images from registry
  - Verify ModelosSection renders images from registry
  - Ensure all tests pass, ask the user if questions arise.
  - _Requirements: 5.4, 6.4, 7.4, 8.1, 8.2, 8.3, 8.4, 8.5, 8.6_

## Notes

- No property-based tests are included because the design explicitly states PBT does not apply to this feature (fixed inputs, side-effect-heavy script, static data)
- The generation script instantiates strategy classes directly with `new` (no DI container needed — strategies have no real constructor dependencies)
- The script does NOT require the API server to be running; it reads template HTML files directly from source
- Running the script multiple times with unchanged templates produces identical output (idempotent)
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
