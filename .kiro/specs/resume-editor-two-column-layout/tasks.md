# Implementation Plan: Resume Editor Two-Column Layout

## Overview

Refatoração do layout da tela de edição de currículo para substituir o `PreviewActionBar` de largura total por um layout de duas colunas (40/60) com toolbar compacta integrada na coluna do editor e preview sticky na coluna direita. A implementação é puramente estrutural/UI — nenhuma mudança de state management é necessária.

## Tasks

- [x] 1. Set up testing infrastructure
  - [x] 1.1 Install Vitest, React Testing Library, and fast-check
    - Install `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`, and `fast-check` as dev dependencies
    - Create `vitest.config.ts` with jsdom environment and path aliases matching `tsconfig.json`
    - Create a test setup file (`src/test/setup.ts`) importing `@testing-library/jest-dom`
    - Add `"test": "vitest --run"` script to `package.json`
    - _Requirements: N/A (infrastructure)_

- [x] 2. Create CompactToolbar component
  - [x] 2.1 Create CompactToolbar component file
    - Create `src/components/curriculos/CompactToolbar.tsx`
    - Implement the `CompactToolbarProps` interface as defined in the design document
    - Port all action logic from `PreviewActionBar` (template validation, FSM state transition, formatted save time)
    - Render two-row layout: top row (Voltar, Trocar Template, Ver análise), bottom row (save status, Copiar link, Baixar PDF)
    - Use compact sizing (`h-7`, smaller padding) as specified in the design
    - Include `TemplatePickerModal` integration
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_

  - [ ]* 2.2 Write property test: Save status indicator correctness
    - **Property 1: Save status indicator correctness**
    - For any combination of (isSaving, hasUnsavedEdits, lastSavedAt), exactly one of the three mutually exclusive status indicators is rendered
    - Use fast-check to generate all boolean/string combinations and assert mutual exclusivity
    - **Validates: Requirements 3.5**

  - [ ]* 2.3 Write property test: All toolbar actions are always present and invocable
    - **Property 2: All toolbar actions are always present and invocable**
    - For any valid set of CompactToolbarProps, all required action elements (Voltar, Trocar Template, Copiar link, Baixar PDF) are rendered and clickable
    - Use fast-check to generate arbitrary prop combinations and verify presence of all action elements
    - **Validates: Requirements 3.2, 3.3, 3.6, 3.7**

  - [ ]* 2.4 Write property test: Template selection respects paywall guard
    - **Property 3: Template selection respects paywall guard**
    - For any template selection where onTemplateAttempt returns false, onTemplateChange is never called
    - Use fast-check to generate template strings and verify the guard behavior
    - **Validates: Requirements 6.4**

- [x] 3. Checkpoint - Verify CompactToolbar
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Refactor ReviewModeState to two-column layout
  - [x] 4.1 Modify ReviewModeState to use two-column grid layout
    - Remove the `PreviewActionBar` import and rendering from `ReviewModeState`
    - Remove the wrapping `<div className="space-y-3">` and header section with "Editor" label
    - Replace with a single `<section>` using `grid grid-cols-1 gap-4 lg:grid-cols-[2fr_3fr]`
    - Move `id="resume-editor-form"` to the editor column container div
    - Add `CompactToolbar` as the first child of the editor column, above `EditResumePanel`
    - Pass all relevant props from `ReviewModeState` to `CompactToolbar`
    - _Requirements: 1.1, 1.2, 2.1, 2.2, 2.3, 3.1_

  - [x] 4.2 Implement sticky preview column for desktop
    - Apply `lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto` to the preview column wrapper
    - Ensure the preview column uses `min-w-0` to prevent overflow in grid
    - Keep the existing `rounded-xl border` wrapper around `ResumePreviewCanvas`
    - _Requirements: 4.1, 4.2, 4.3_

  - [x] 4.3 Ensure responsive stacking on mobile
    - Verify `grid-cols-1` applies below `lg` breakpoint (editor stacks above preview)
    - Ensure `CompactToolbar` remains fully functional in single-column mode
    - Preview column should have normal scroll behavior (no sticky) on mobile
    - _Requirements: 5.1, 5.2, 5.3_

  - [ ]* 4.4 Write unit tests for ReviewModeState layout structure
    - Test that `PreviewActionBar` is NOT rendered in the new layout
    - Test that `CompactToolbar` IS rendered within the editor column
    - Test that the grid container has correct responsive classes
    - Test that `openEditOnLoad` still triggers scroll to `resume-editor-form`
    - _Requirements: 1.1, 1.2, 6.7_

- [x] 5. Checkpoint - Verify full layout integration
  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Clean up deprecated PreviewActionBar usage
  - [x] 6.1 Remove PreviewActionBar import from ReviewModeState
    - Confirm `PreviewActionBar` is no longer imported or referenced in `ReviewModeState.tsx`
    - Optionally add a deprecation comment to `PreviewActionBar.tsx` indicating it's no longer used by the editor layout
    - Verify no other components in the editor flow depend on `PreviewActionBar`
    - _Requirements: 1.1, 1.2_

- [x] 7. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific layout structure and behavior
- No state management changes are needed — this is purely a structural/UI refactoring
- The `PreviewActionBar` component file is preserved (not deleted) as it may be used elsewhere

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2", "2.3", "2.4"] },
    { "id": 3, "tasks": ["4.1"] },
    { "id": 4, "tasks": ["4.2", "4.3"] },
    { "id": 5, "tasks": ["4.4", "6.1"] }
  ]
}
```
