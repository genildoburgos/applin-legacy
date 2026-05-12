# Applin — Frontend Refactor Masterplan

## Objective

Refactor the Applin frontend into a quieter, premium, maintainable product experience without radically changing the product structure.

The goal is NOT to redesign everything.
The goal is to:

- reduce visual noise
- remove “AI-generated UI” feeling
- increase perceived product quality
- simplify navigation
- improve hierarchy and spacing
- create a strong visual identity
- improve long-term maintainability
- consolidate UX into fewer, stronger surfaces
- **create a high-focus environment for resume editing and review**

This document defines:

1. Product philosophy
2. Design system direction
3. Visual rules
4. Refactor order
5. Tactical implementation steps
6. Anti-patterns to avoid
7. Agent prompts for each refactor phase

---

# 1. Product Philosophy

## Target Feeling

Applin should feel like:

- a focused AI productivity tool
- calm and premium
- technically sophisticated
- minimal but not empty
- modern without looking trendy
- dense in value but light in appearance

Reference positioning:

- Linear
- Vercel
- Raycast
- Notion Dark
- Arc Browser
- Perplexity
- Resend

---

# 2. Core UX Philosophy

## Quiet Interface

The interface must stop competing for attention.

The UI should disappear behind the workflow.

The user should focus on:

- creating resumes
- improving resumes
- exporting resumes

NOT on:

- decorations
- badges
- colors
- borders
- large visual containers

---

## Rules

### PRIORITIZE

- whitespace
- typography hierarchy
- contextual actions
- progressive disclosure
- minimal surfaces
- focus states
- consistency
- clarity
- restrained motion

### REMOVE

- excessive borders
- multiple accent colors
- heavy shadows
- excessive separators
- visual clutter
- duplicated actions
- permanent action buttons
- excessive labels
- emoji usage
- excessive card nesting
- oversized headers
- generic vector illustrations (e.g., unDraw style)

---

# 3. Final Product Structure

## Main Surfaces

Only three major application surfaces:

### 1. Dashboard
Central workspace.
Contains:

- resume list
- create CTA
- onboarding states
- upgrade states
- credits visibility

### 2. Editor & Review Workspace
High-focus, distraction-free environment for generation and editing.
Contains:

- split-screen layout (Content / AI Inputs vs PDF Preview)
- distraction-free editing ("Focus Mode")
- dynamic generation states
- real-time ATS scoring
- download/export actions

### 3. Settings
Secondary management surface.
Contains:

- profile
- security
- appearance
- billing
- preferences

Settings can use left-side navigation.
Dashboard and Editor should NOT.

---

# 4. Visual Identity Direction

## Visual Style

Dark quiet luxury.

Not cyberpunk.
Not crypto.
Not startup-template.

The interface should feel restrained.

---

# 5. Color System

## Philosophy

Color = meaning.

Accent colors should only exist where attention is required.

The interface must mostly rely on:

- tonal hierarchy
- typography
- spacing
- opacity

NOT color overload.

---

## Recommended Palette

### Background

```css
--background: #0f1115;
```

### Surface

```css
--surface: #171a21;
```

### Surface Hover

```css
--surface-hover: #1d212b;
```

### Border

```css
--border: #262b36;
```

### Primary Text

```css
--text-primary: #f5f7fa;
```

### Secondary Text

```css
--text-secondary: #98a2b3;
```

### Accent (Premium Gold/Amber)

```css
--accent: #e6b800;
```

OR

```css
--accent: #d4a017;
```

---

## Accent Usage Rules

Accent color can ONLY be used for:

- primary CTA
- active states
- keyboard focus
- important highlights
- onboarding progression
- upgrade triggers

Accent color must NOT be used for:

- large surfaces
- cards
- section backgrounds
- decorative icons
- random labels

---

# 6. Typography System

## Font Recommendation

### Primary Font

Geist

### Optional Mono

Geist Mono

Use mono ONLY for:

- credits
- **ATS score (e.g., 92/100) — to convey technical precision**
- metadata
- timestamps
- technical indicators

---

## Typography Philosophy

Typography should carry hierarchy.

NOT containers.

---

## Typography Scale

### Hero

```css
font-size: 48px-56px;
line-height: 0.95-1.05;
letter-spacing: -0.03em;
font-weight: 600;
```

### Section Titles

```css
font-size: 24px-32px;
font-weight: 600;
```

### Card Titles

```css
font-size: 18px-20px;
font-weight: 500;
```

### Body

```css
font-size: 14px-16px;
line-height: 1.5;
```

### Metadata

```css
font-size: 12px-13px;
opacity: 0.7;
```

---

## Typography Rules

### Use ONLY

- 400
- 500
- 600

Avoid excessive bold.

---

# 7. Spacing System

## Philosophy

Low density.
High breathing room.

The UI should feel calm.

---

## Spacing Rules

### Avoid

- compact stacked sections
- card-inside-card layouts
- excessive grouping
- cramped actions

### Prefer

- large vertical rhythm
- isolated sections
- fewer visible controls
- whitespace-based separation
- denser padding ONLY inside the Editor form for utility purposes

---

# 8. Shadows, Borders & Accessibility

## Borders

Borders should almost disappear.

Use:

```css
border-color: rgba(255,255,255,0.06)
```

NOT visible gray outlines.

## Accessibility & Focus States

Because borders and backgrounds are subtle, **interactive states must not be**.
- `focus-visible` states MUST be sharp, high-contrast, and use the `--accent` color.
- Ensure text contrast ratios (e.g., secondary text vs background) meet web standards. The UI can be dark without being unreadable.

## Shadows

Minimal.

Never use:

- large blur shadows
- neumorphism
- glowing cards

Preferred:

```css
box-shadow: 0 1px 2px rgba(0,0,0,0.2)
```

OR no shadow.

---

# 9. Interaction Philosophy

## Contextual Actions

Current issue:

Too many visible actions.

Solution:

- use hover actions
- use three-dot menus
- use contextual popovers
- reduce permanent buttons

---

## Rule

Information first.
Actions second.

---

# 10. Dashboard Refactor Direction

## Final Dashboard Structure

### Header

Minimal.

Left:
- logo

Right:
- credits
- avatar

Move secondary actions into avatar dropdown.

---

## Hero Section

Main purpose:
Drive creation flow.

### Headline
Create resumes optimized for ATS.

### Primary CTA
Create Resume

---

## Resume Grid

Cards should feel like:

- live documents
- calm workspace items
- content-first objects

NOT admin dashboard widgets.

Visible:
- title, updated date, language, template, ATS score (Mono)

Hidden inside menu:
- edit, export, duplicate, delete

---

# 11. Editor & Review Refactor Direction

## Goal

Transform the editing and reviewing experience into a high-utility, distraction-free "Focus Mode".

## Structure

### The Split-Screen
When editing or reviewing a generated resume:
- **Left Panel (Inputs/AI):** Forms, ATS suggestions, Chat/Prompt interface.
- **Right Panel (Preview):** Live PDF rendering.

### Focus Mode Philosophy
- Global navigation (headers/sidebars) MUST disappear or collapse into a minimal breadcrumb when in the Editor.
- The user's entire cognitive capacity should be focused on the document.

### Actions
- "Save", "Export", and "Regenerate" should be grouped logically at the top or bottom of the work panels, not scattered.

---

# 12. Generation & FSM UX Philosophy

## The Problem
Generating resumes takes time (AI processing).

## The Goal
User perceives value during the wait time.

## Perceived Performance (Micro-copy)
Instead of a static "Loading..." or generic spinner, use dynamic micro-copy that makes the AI feel intelligent and active:
- "Lendo descrição da vaga..."
- "Extraindo palavras-chave para ATS..."
- "Alinhando experiências..."
- "Ajustando formatação..."

---

# 13. Settings Refactor Direction

Transform settings from a large technical form INTO a focused configuration workspace with a left-navigation layout.

---

# 14. Upgrade & Monetization UX

Upgrade should feel contextual.
Use usage-based prompts instead of aggressive sales UI.

---

# 15. Motion System

Motion should clarify and soften transitions, NOT entertain.
Duration: 150ms–250ms.
Allowed: opacity fade, slight translate, skeleton transitions.

---

# 16. Anti-AI Design Rules

## NEVER GENERATE

- emoji-based UI
- oversized gradients
- thick borders
- large floating shadows
- cards inside cards
- generic vector illustrations (e.g., unDraw)
- generic SaaS sections

## Asset Management
Prefer:
- Purely typographic empty states.
- High-contrast, monochromatic abstract textures if visuals are strictly necessary.

---

# 17. Technical Refactor Order

This order is IMPORTANT.

Do NOT redesign screens before stabilizing foundations.

---

# PHASE 0 - CRITICAL UX HOTFIX (GENERATION ENTRY CONTAINER)

## Goal

Apply a minimal-risk UX correction to the resume generation entry flow before larger visual refactors.

## Problem Found

In the current frontend implementation, the "Criar novo curriculo" flow is opening as a lateral sheet container (`ResumeListState`) instead of the expected modal experience.

## Minimal Fix Scope

- Restore a modal-first generation entry on desktop (centered dialog).
- Keep a mobile-friendly pattern (drawer/sheet or full-screen modal) only on small breakpoints.
- Preserve existing business flow and generation FSM behavior.
- Reduce perceived content overload in the generation entry surface by collapsing secondary guidance blocks by default.
- Keep focus management and escape/overlay close behavior fully accessible.

## Acceptance Criteria

- Clicking "Criar novo curriculo" opens the expected container pattern (desktop modal, mobile adaptive container).
- Confirmation modal still opens correctly after form validation.
- No regression in generation states (`NEW_GENERATION`, `ANALYZING`, `GENERATING`, `REVIEW_MODE`).
- No regression for paywall and billing redirects.

## Agent Prompt - Phase 0

```txt
Apply a minimal UX hotfix in the resume generation entry flow.

CONTEXT:
The current behavior opens only a lateral sheet and users expect a modal-first experience.

IMPLEMENT:
- Desktop: centered modal container for "Criar novo curriculo".
- Mobile: keep adaptive container (sheet/drawer/full-screen) with good usability.
- Preserve current business logic, FSM transitions, paywall checks, and route behavior.
- Keep accessibility: focus trap, close on escape/overlay, keyboard-safe.
- Reduce visual overload in this entry container using progressive disclosure for secondary informational blocks.

Do not redesign the full feature. This is a stability and UX correction.
```

---

# PHASE 1 — FOUNDATION

## Goal

Establish the new design system.

## Technical Caveat (Tailwind v4 vs v3)
Validate if existing shadcn/ui components support Tailwind v4 (CSS variables based). If migration breaks existing components heavily, stick to Tailwind v3.4+ stable and implement the dark-first tokens there. Do not break the build just to force v4.

## Tasks

- refactor global tokens
- implement dark-first system
- define spacing scale
- standardize typography (Geist + Geist Mono)
- define border/shadow rules
- define semantic colors
- create interaction tokens & a11y focus states
- normalize motion

## Agent Prompt — Phase 1

```txt
You are refactoring a production-grade AI SaaS frontend called Applin.

Your mission is NOT to redesign the product.
Your mission is to establish a premium dark-first design foundation inspired by: Linear, Vercel, Raycast.

CRITICAL GOALS:
- eliminate “AI-generated UI” feeling
- reduce visual noise
- create quiet premium aesthetics
- ensure high-contrast accessibility on focus states

TECH STACK CAVEAT:
Check Tailwind version compatibility with shadcn/ui. Use CSS variables for tokens.

STRICT DESIGN RULES:
- dark-first UI (#0f1115 background)
- almost invisible borders (rgba(255,255,255,0.06))
- minimal shadows
- typography-driven hierarchy

TYPOGRAPHY:
- Geist as primary font
- Geist Mono STRICTLY for ATS scores and credits.

Implement:
1. semantic design tokens
2. refined dark palette
3. spacing scale
4. typography scale
5. high-contrast focus states (a11y)
```

---

# PHASE 2 — LAYOUT SIMPLIFICATION

## Goal

Reduce structural noise.

## Tasks

- simplify headers
- remove unnecessary wrappers
- reduce nested containers
- improve spacing rhythm

## Agent Prompt — Phase 2

```txt
Refactor the application layout system for Applin.

Focus on structural simplification, layout rhythm, whitespace, hierarchy, and removal of visual clutter.
Remove unnecessary wrappers, reduce visible separators, avoid card-inside-card layouts.

The UI should resemble Linear, Arc, Vercel.
Refactor layout architecture only. Do not rewrite business logic.
```

---

# PHASE 3 — DASHBOARD REFACTOR

## Goal

Transform dashboard into a focused workspace.

## Tasks

- redesign resume cards (add Mono ATS score)
- improve hero section
- implement contextual menus (three dots)

## Agent Prompt — Phase 3

```txt
Refactor the Applin dashboard experience into a calm AI workspace.

IMPLEMENT:
- minimalist header
- focused hero section
- refined resume cards (Title, Date, ATS Score in Mono font)
- hover actions and contextual three-dot menus

The primary CTA must always be visually obvious. Secondary actions must be quiet.
```

---

# PHASE 4 — SETTINGS REFACTOR

## Goal

Transform settings into a focused configuration workspace.

## Tasks

- add left-side settings nav
- isolate sections
- progressive disclosure

## Agent Prompt — Phase 4

```txt
Refactor the Applin settings experience. Transform it from a long technical form into a premium focused configuration workspace.

IMPLEMENT:
- left-side navigation
- isolated settings sections
- cleaner form rhythm
- improved spacing and subtle validation states
```

---

# PHASE 5 — EDITOR & REVIEW REFACTOR (NEW)

## Goal

Transform the resume editing and reviewing experience into a high-utility, distraction-free "Focus Mode".

## Tasks

- Hide/collapse global navigation.
- Implement split-screen layout (Inputs vs PDF Preview).
- Improve spacing for high-utility forms (denser padding allowed here for productivity).
- Position primary actions (Save, Export, Regenerate) cohesively.

## Agent Prompt — Phase 5

```txt
Refactor the Editor & Review workspace for Applin.

This is the most critical surface of the product. It must be a distraction-free "Focus Mode".

GOALS:
- Hide or collapse global navigation to maximize screen real estate.
- Implement a clean split-screen layout: Editor/Forms on the left, PDF Preview on the right.
- Prioritize utility: Padding inside forms can be denser to fit more information, but borders should remain subtle.
- Make real-time ATS scoring visible but not distracting (use Geist Mono).
- Group actions (Export, Save, Regenerate) logically.

Do not use flashy elements. This is a work surface.
```

---

# PHASE 6 — FSM UX & GENERATION POLISH

## Goal

Improve transition states, perceived performance, and flow continuity.

## Tasks

- Implement dynamic micro-copy for AI generation.
- Improve skeleton loaders.

## Agent Prompt — Phase 6

```txt
Refactor FSM-related UX states for Applin (NEW_GENERATION -> ANALYZING -> GENERATING -> REVIEW_MODE).

GOALS:
- smoother transitions
- improve perceived performance during AI generation

IMPLEMENT:
- Dynamic micro-copy during the GENERATING state (e.g., "Lendo descrição da vaga...", "Ajustando formatação para ATS...").
- Premium skeleton loaders for the PDF preview.
- Contextual status feedback.
```

---

# PHASE 7 — FINAL POLISH & CONSISTENCY

## Goal

Remove remaining inconsistencies.

## Tasks

- audit spacing, typography, borders, hover states
- ensure no generic vector illustrations exist

## Agent Prompt — Phase 7

```txt
Perform a final premium UI consistency pass across the Applin frontend.

Audit and improve spacing, typography, hover behavior, active states, border consistency.
REMOVE leftover heavy borders, old card styles, inconsistent spacing, duplicate patterns, noisy badges, and generic vector illustrations (eDraw/isometric styles).

The final result should feel calm, premium, focused, modern, and technically sophisticated.
```

---

# 18. Responsive Strategy

Mobile should feel simplified and uncluttered. Use bottom-sheet actions and reduce density.

---

# 19. Final Expected Outcome

The interface should disappear behind the workflow.
Applin will feel like a mature, high-value professional tool.

---

# 20. Frontend Coverage Matrix (Mandatory Scope)

This masterplan must cover **all frontend surfaces**, not only the authenticated app.

## Public Marketing Surface

- `/` (Landing page + all `components/landing/*` sections)
- `RootHeader`
- `Footer`

## Public Acquisition & Authentication Surface

- `/login`
- `/cadastro` (signup + email confirmation step)
- `/esqueci-senha`
- `/resetar-senha`
- `/auth/google/callback`

## Public Trust & Support Surface

- `/ajuda`
- `/termos`
- `/privacidade`

## Authenticated Product Surface

- `/app` (state router/entry orchestration)
- `/app/resumes` (dashboard/list + compose state)
- `/app/resumes/new` (compose redirect flow)
- `/app/resumes/[id]` (editor/review workspace)
- `/app/account` (settings)
- `/app/account/billing` (paywall/billing)

## Shared System Surface

- `src/app/layout.tsx` and `src/app/globals.css`
- typography tokens and font loading strategy
- core UI primitives in `src/components/ui/*`
- shared feedback components (loading/error/success/toast)

No phase can be marked complete without passing this coverage matrix.

---

# PHASE 8 - PUBLIC SURFACES ALIGNMENT (LANDING + AUTH + LEGAL + HELP)

## Goal

Align non-authenticated pages with the same premium design system while preserving conversion and clarity.

## Tasks

- Refactor landing page sections to the quiet premium visual language while keeping conversion hierarchy.
- Standardize all auth screens (`/login`, `/cadastro`, `/esqueci-senha`, `/resetar-senha`, callback loading state) with consistent spacing, form rhythm, feedback states, and focus-visible behavior.
- Refactor trust/support pages (`/ajuda`, `/termos`, `/privacidade`) to share the same typography, spacing, and readability system.
- Normalize public headers/footers and their responsive behavior.
- Ensure mobile behavior is intentionally designed across all public pages.

## Agent Prompt - Phase 8

```txt
Refactor all Applin public-facing surfaces to match the premium dark-first system already defined for the product app.

SCOPE (MANDATORY):
- Landing page (/), including all landing sections and conversion CTAs.
- Authentication pages (/login, /cadastro, /esqueci-senha, /resetar-senha, /auth/google/callback).
- Trust and support pages (/ajuda, /termos, /privacidade).

GOALS:
- Keep conversion clarity and strong CTA hierarchy.
- Remove visual noise and inconsistent component patterns.
- Unify spacing, typography, and focus-visible accessibility states.
- Keep legal/help pages highly readable and calm.

Do not introduce flashy marketing styles. Use the same restrained premium language from the main app.
```
