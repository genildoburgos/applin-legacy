## 1. Visual Philosophy
The design must be clean, professional, and targeted towards tech-savvy recruiters. We follow a "Modern SaaS" aesthetic.

## 2. Design System: shadcn/ui + Tailwind CSS
We do NOT create custom component styles from scratch.
- **Components:** Strictly use components from `shadcn/ui` (Buttons, Inputs, Cards, Dialogs, etc.).
- **Styling:** Use Tailwind CSS utility classes for layout, spacing, and minor tweaks.
- **Theming:** Use the default shadcn/ui themes (CSS Variables for colors). Do NOT hardcode hex colors in Tailwind classes (e.g., use `bg-primary` or `bg-card`, NEVER `bg-[#3182ce]`).

## 3. Handling Visual References (Figma/Screenshots)
When I provide screenshots or wireframes as reference:
1. **Analyze Layout:** Use the images strictly to understand the structural layout (where sidebars, forms, and buttons are positioned).
2. **Apply Design System:** Do NOT attempt to copy the exact styles (fonts, colors, border-radii) from the reference image. Instead, render that exact layout using default `shadcn/ui` components and the project's color palette.
3. **Responsive Default:** Every layout derived from an image must be responsive by default using Tailwind's `sm:`, `md:`, `lg:` prefixes.

## 4. Key UI Flows & Interaction
- **Labor Illusion:** On the generation loading screen, implement an animated UI that shows dynamic messages based on the logs from `/docs/04-database-contracts.md` (e.g., displaying "Optimizing with Gemini...").
- **Watermark:** The `hasWatermark` boolean in `Resume` model MUST be handled via CSS. When true, apply a diagonal, semi-transparent text overlay (`opacity: 0.1` or `0.05`) over the entire resume view and PDF output.
- **JSON Editor Form:** Render the `ResumeDataContract` (JSON) as a clean, sectioned form using standard UI components. Each `experience` and `education` item should be in a separate `Card` component.