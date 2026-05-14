# Requirements Document

## Introduction

This feature improves the template showcase experience in two ways: (1) redesigning the existing `ModelosSection` on the landing page to display templates larger and more legibly (1 on mobile, 2 on desktop instead of 3), and (2) creating a dedicated `/modelos` page that showcases all available templates in a full-page layout. A footer link connects users to the new page.

## Glossary

- **ModelosSection**: The landing page section that showcases resume template previews in a carousel format.
- **Templates_Page**: The dedicated `/modelos` route that displays all available templates in a full-page grid layout.
- **Template_Registry**: The centralized data source (`TEMPLATE_REGISTRY`) containing metadata for all resume templates (id, displayName, description, thumbnailPath, largePath, tags).
- **Carousel**: A UI component that cycles through a set of items with navigation controls (arrows and dot indicators).
- **Footer**: The site-wide footer component containing navigation links organized by category (Produto, Suporte, Legal).
- **RootHeader**: The site-wide header/navigation component used on public pages.
- **CTA_Button**: A call-to-action button that directs users to sign up or generate a resume.

## Requirements

### Requirement 1: ModelosSection Responsive Layout

**User Story:** As a landing page visitor, I want to see templates displayed large enough to read their content, so that I can evaluate template quality before signing up.

#### Acceptance Criteria

1. WHEN the viewport width is below 768px, THE ModelosSection SHALL display 1 template at a time using the full available width.
2. WHEN the viewport width is 768px or above, THE ModelosSection SHALL display 2 templates side by side using the full available width.
3. THE ModelosSection SHALL render each template image at a size where body text within the template is legible without zooming.
4. THE ModelosSection SHALL use the `largePath` image from the Template_Registry for each displayed template.

### Requirement 2: ModelosSection Carousel Navigation

**User Story:** As a landing page visitor, I want to navigate between templates smoothly, so that I can browse all available options.

#### Acceptance Criteria

1. THE ModelosSection SHALL provide previous and next arrow buttons for navigating between template groups.
2. THE ModelosSection SHALL provide dot indicators representing each template group position.
3. WHEN a user clicks a dot indicator, THE ModelosSection SHALL navigate to the corresponding template group.
4. WHEN a user navigates between template groups, THE ModelosSection SHALL animate the transition using framer-motion.
5. THE ModelosSection SHALL wrap navigation so that advancing past the last template returns to the first.

### Requirement 3: ModelosSection Section Content

**User Story:** As a landing page visitor, I want to understand the value proposition and take action, so that I can proceed to create my resume.

#### Acceptance Criteria

1. THE ModelosSection SHALL display a section heading describing the template value proposition.
2. THE ModelosSection SHALL display a descriptive subtitle below the heading.
3. THE ModelosSection SHALL display a CTA_Button linking to the sign-up page (`/cadastro`).
4. THE ModelosSection SHALL display the template name and description below each template image.

### Requirement 4: Dedicated Templates Page Layout

**User Story:** As a site visitor, I want a dedicated page to browse all available templates, so that I can compare them and decide to sign up.

#### Acceptance Criteria

1. THE Templates_Page SHALL be accessible at the `/modelos` route.
2. THE Templates_Page SHALL use the RootHeader component at the top of the page.
3. THE Templates_Page SHALL use the Footer component at the bottom of the page.
4. THE Templates_Page SHALL contain a `<main>` element wrapping the page content between header and footer.
5. THE Templates_Page SHALL export SEO metadata including a title and description relevant to resume templates.

### Requirement 5: Templates Page Grid Display

**User Story:** As a site visitor on the templates page, I want to see all templates in a legible grid, so that I can compare designs side by side.

#### Acceptance Criteria

1. THE Templates_Page SHALL display all templates from the Template_Registry.
2. WHEN the viewport width is below 768px, THE Templates_Page SHALL display templates in a single-column grid.
3. WHEN the viewport width is between 768px and 1024px, THE Templates_Page SHALL display templates in a 2-column grid.
4. WHEN the viewport width is 1024px or above, THE Templates_Page SHALL display templates in a 2 or 3-column grid.
5. THE Templates_Page SHALL render each template using the `largePath` image at a size where body text is legible.
6. THE Templates_Page SHALL display the template name, description, and tags for each template.

### Requirement 6: Templates Page Call to Action

**User Story:** As a site visitor on the templates page, I want a clear action to take after browsing templates, so that I can start creating my resume.

#### Acceptance Criteria

1. THE Templates_Page SHALL display a CTA_Button that links to the sign-up page (`/cadastro`).
2. THE Templates_Page SHALL display a heading or introductory text explaining the available templates.

### Requirement 7: Footer Navigation Link

**User Story:** As a site visitor, I want to find the templates page from the footer, so that I can discover and access it from any page.

#### Acceptance Criteria

1. THE Footer SHALL include a "Modelos" link in the "Produto" section.
2. WHEN a user clicks the "Modelos" link, THE Footer SHALL navigate to the `/modelos` route.
3. THE Footer SHALL render the "Modelos" link using the same styling as other links in the "Produto" section.

### Requirement 8: Data Source Constraints

**User Story:** As a developer, I want the feature to use existing data and assets, so that no new image generation or registry changes are needed.

#### Acceptance Criteria

1. THE ModelosSection SHALL use the existing `TEMPLATE_REGISTRY` as its sole data source for template metadata.
2. THE Templates_Page SHALL use the existing `TEMPLATE_REGISTRY` as its sole data source for template metadata.
3. THE ModelosSection SHALL use existing WebP images from `/images/templates/` without modification.
4. THE Templates_Page SHALL use existing WebP images from `/images/templates/` without modification.
