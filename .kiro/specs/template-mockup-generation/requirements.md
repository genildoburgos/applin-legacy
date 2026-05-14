# Requirements Document

## Introduction

This feature generates professional mockup images of the existing 5 resume templates for use in the landing page showcase, template selection modal, and template preview cards. A Playwright-based script renders the real Handlebars HTML templates with realistic fictional data and captures high-quality WebP screenshots in two sizes (thumbnail and large). The generated images replace the current low-quality JPGs and hand-coded CSS mini-previews, providing an accurate visual representation of each template.

## Glossary

- **Mockup_Script**: The Playwright-based Node.js script that renders HTML templates in a headless browser and captures screenshots
- **Template_Registry**: A TypeScript module in the frontend that maps each template ID to its display metadata (name, description, image paths, tags)
- **Mock_Data**: A static JSON/TypeScript file containing realistic fictional resume data conforming to the ResumeData interface, written in Portuguese
- **Template_Engine**: The existing Handlebars-based rendering system in the API that compiles HTML templates with ResumeData
- **Thumbnail_Image**: A small WebP image optimized for use in the template selection modal (approx. 400px width)
- **Large_Image**: A high-resolution WebP image optimized for the landing page showcase (approx. 800px width)
- **TemplatePickerModal**: The existing React dialog component that allows users to select a resume template
- **ModelosSection**: The existing landing page section that showcases available resume templates in a carousel grid

## Requirements

### Requirement 1: Mock Resume Data File

**User Story:** As a developer, I want a realistic fictional resume data file in Portuguese, so that the mockup script can render templates with representative content.

#### Acceptance Criteria

1. THE Mock_Data SHALL conform to the ResumeData interface defined in `apps/api/src/infrastructure/renderer/types/pdf-renderer.types.ts`
2. THE Mock_Data SHALL contain content written in Brazilian Portuguese (lang: "pt")
3. THE Mock_Data SHALL include populated values for all sections: name, title, email, phone, location, summary, skills (at least 3 groups), experience (at least 3 entries), education (at least 2 entries), projects (at least 2 entries), languages (at least 2 entries), and certifications (at least 2 entries)
4. THE Mock_Data SHALL use fictional personal information that does not correspond to any real person
5. THE Mock_Data SHALL include pdfLabels matching the Portuguese locale labels

### Requirement 2: Screenshot Generation Script

**User Story:** As a developer, I want an automated script that renders each template as a real HTML page and captures screenshots, so that I can generate accurate mockup images without manual effort.

#### Acceptance Criteria

1. THE Mockup_Script SHALL use Playwright with Chromium to render each template HTML in a headless browser
2. THE Mockup_Script SHALL compile each of the 5 Handlebars templates (harvard, linkedin, minimalist, modern, professional) using the Template_Engine logic and Mock_Data
3. THE Mockup_Script SHALL capture two screenshots per template: one Thumbnail_Image and one Large_Image
4. THE Mockup_Script SHALL output images in WebP format with optimized quality (quality parameter between 80-90)
5. THE Mockup_Script SHALL render the HTML page simulating an A4 page (210mm × 297mm) centered on a neutral background with a soft drop shadow
6. THE Mockup_Script SHALL save output images to `apps/front/public/images/templates/`
7. THE Mockup_Script SHALL name files using the pattern `{template_id}-thumb.webp` and `{template_id}-large.webp`
8. THE Mockup_Script SHALL produce exactly 10 output files (5 templates × 2 sizes)
9. THE Mockup_Script SHALL be executable via a package.json script command (e.g., `pnpm run generate:mockups`)
10. WHEN a template HTML file is updated, THE Mockup_Script SHALL produce updated screenshots when re-executed
11. IF a template file is missing or fails to compile, THEN THE Mockup_Script SHALL log a descriptive error and continue processing remaining templates

### Requirement 3: Image Output Specifications

**User Story:** As a frontend developer, I want optimized images in consistent sizes, so that the landing page and modal load quickly and look professional.

#### Acceptance Criteria

1. THE Thumbnail_Image SHALL have a width of approximately 400px with height proportional to A4 aspect ratio (210:297)
2. THE Large_Image SHALL have a width of approximately 800px with height proportional to A4 aspect ratio (210:297)
3. THE Mockup_Script SHALL output WebP files with a maximum file size target of 100KB per thumbnail and 300KB per large image
4. THE Mockup_Script SHALL render the page with a light neutral background (e.g., #f8f9fa) surrounding the A4 page element
5. THE Mockup_Script SHALL apply a subtle box-shadow to the A4 page element to create a professional floating-page appearance

### Requirement 4: Template Registry

**User Story:** As a frontend developer, I want a centralized registry of template metadata, so that all components reference consistent template information from a single source of truth.

#### Acceptance Criteria

1. THE Template_Registry SHALL be a TypeScript module located in the frontend source directory
2. THE Template_Registry SHALL export an array of template objects, each containing: id, displayName, description, thumbnailPath, largePath, and optional tags
3. THE Template_Registry SHALL include entries for all 5 templates: harvard, minimalist, professional, linkedin, modern
4. THE Template_Registry SHALL use the following descriptions: minimalist="Limpo, direto e ideal para ATS", harvard="Clássico, elegante e tradicional", professional="Estruturado para perfis corporativos", linkedin="Visual moderno com destaque lateral", modern="Design atual com mais presença visual"
5. THE Template_Registry SHALL reference image paths relative to the public directory (e.g., `/images/templates/harvard-thumb.webp`)
6. THE Template_Registry SHALL export a TypeScript type for the template entry object

### Requirement 5: Template Picker Modal Integration

**User Story:** As a user, I want to see real template previews in the selection modal, so that I can make an informed choice about which template to use.

#### Acceptance Criteria

1. WHEN the TemplatePickerModal is opened, THE TemplatePickerModal SHALL display real template Thumbnail_Image images instead of hand-coded CSS mini-previews
2. WHEN a template is selected, THE TemplatePickerModal SHALL display the corresponding Large_Image as the enlarged preview
3. THE TemplatePickerModal SHALL import template data from the Template_Registry
4. THE TemplatePickerModal SHALL preserve all existing functionality: open/close behavior, template selection callback, confirm button, and dialog accessibility
5. THE TemplatePickerModal SHALL use Next.js Image component for optimized image loading with appropriate width and height attributes
6. IF a template image fails to load, THEN THE TemplatePickerModal SHALL display a neutral placeholder instead of a broken image

### Requirement 6: Landing Page Integration

**User Story:** As a visitor, I want to see high-quality template previews on the landing page, so that I can evaluate the product quality before signing up.

#### Acceptance Criteria

1. THE ModelosSection SHALL display Large_Image files for each template in the carousel grid
2. THE ModelosSection SHALL import template data from the Template_Registry as the single source of truth
3. THE ModelosSection SHALL use Next.js Image component with appropriate sizing and quality attributes
4. THE ModelosSection SHALL preserve existing carousel navigation (arrows, dots, mobile buttons)
5. THE ModelosSection SHALL maintain the existing responsive layout: grid with up to 3 cards on desktop, navigation buttons on mobile

### Requirement 7: Responsive Display

**User Story:** As a user on any device, I want the template showcase to adapt to my screen size, so that I can browse templates comfortably.

#### Acceptance Criteria

1. WHILE the viewport width is at least 1024px, THE ModelosSection SHALL display templates in a grid of 3 columns
2. WHILE the viewport width is between 768px and 1023px, THE ModelosSection SHALL display templates in a grid of 2 columns
3. WHILE the viewport width is less than 768px, THE ModelosSection SHALL display templates in a single-column stacked layout with horizontal navigation controls
4. THE TemplatePickerModal SHALL maintain its existing responsive behavior (single-column on mobile, two-column grid on sm+ breakpoint)

### Requirement 8: Constraints and Safety

**User Story:** As a developer, I want clear boundaries on what this feature changes, so that existing functionality remains intact.

#### Acceptance Criteria

1. THE Mockup_Script SHALL NOT modify any existing PDF generation or export logic
2. THE Mockup_Script SHALL NOT create new resume templates
3. THE Mockup_Script SHALL NOT use external/third-party stock images or random image services
4. THE Mock_Data SHALL NOT contain real user data or personally identifiable information of real individuals
5. THE Mockup_Script SHALL be idempotent: running the script multiple times with unchanged templates SHALL produce identical output files
6. THE Mockup_Script SHALL NOT require the API server to be running (it SHALL compile templates directly from source files)
