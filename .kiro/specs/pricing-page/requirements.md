# Requirements Document

## Introduction

This document defines the requirements for the Pricing Page (`/precos`) feature. The page provides a public-facing view of all available credit packages, highlights the free first resume generation, and enables authenticated users to purchase credits through an embedded checkout flow. The page must be responsive, SEO-optimized, and consistent with the existing Applin design system.

## Glossary

- **Pricing_Page**: The server-rendered page at route `/precos` that displays billing packages and purchase options
- **PrecosContent**: The client component responsible for fetching data, rendering package cards, and managing checkout interactions
- **BillingOffer**: A data object representing a purchasable credit package with id, title, credits, price, unitPrice, discountPercent, and isBestValue fields
- **useBillingCatalog**: A React hook that fetches billing configuration from the API and returns offers, loading state, and error state
- **useIntegratedCheckout**: A React hook that manages the embedded Mercado Pago checkout flow
- **IntegratedCheckoutSheet**: A UI component that displays the embedded Mercado Pago payment interface
- **PackageCard**: A UI component that renders a single billing offer with price, credits, highlights, and a buy button
- **Free_CTA_Banner**: A promotional banner informing users that the first resume is free and linking to the registration page
- **Footer**: The site-wide footer component containing navigation links organized by section

## Requirements

### Requirement 1: Page Routing and SEO Metadata

**User Story:** As a visitor, I want to access a dedicated pricing page with proper SEO metadata, so that I can find pricing information through search engines and direct navigation.

#### Acceptance Criteria

1. WHEN a user navigates to `/precos`, THE Pricing_Page SHALL render a complete page with header, main content area, and footer
2. THE Pricing_Page SHALL export metadata with title "Preços | Applin" and a description mentioning credit packages and the free first resume
3. WHEN a search engine crawls `/precos`, THE Pricing_Page SHALL provide server-rendered HTML with the SEO metadata available in the document head

### Requirement 2: Billing Catalog Data Fetching

**User Story:** As a visitor, I want the pricing page to load available packages from the API, so that I always see up-to-date pricing information.

#### Acceptance Criteria

1. WHEN PrecosContent mounts, THE useBillingCatalog hook SHALL fetch billing configuration from the API
2. WHILE the API request is in progress, THE PrecosContent SHALL display a loading skeleton indicator
3. IF the API request fails, THEN THE PrecosContent SHALL display an error message to the user
4. WHEN the API returns billing packages, THE PrecosContent SHALL transform them into BillingOffer objects using buildBillingOffers

### Requirement 3: Offer Filtering and Sorting

**User Story:** As a visitor, I want to see only purchasable packages sorted by size, so that I can easily compare options from smallest to largest.

#### Acceptance Criteria

1. WHEN offers are available, THE PrecosContent SHALL display only offers where credits is greater than 1
2. THE PrecosContent SHALL sort displayed offers in ascending order by credits count
3. WHEN filtering and sorting offers, THE PrecosContent SHALL not mutate the original offers array

### Requirement 4: Free CTA Banner

**User Story:** As a visitor, I want to see a prominent banner about the free first resume, so that I know I can try the service without paying.

#### Acceptance Criteria

1. THE Free_CTA_Banner SHALL always be visible on the pricing page regardless of loading or error state
2. THE Free_CTA_Banner SHALL display a message communicating that the first resume is free
3. THE Free_CTA_Banner SHALL contain a link to `/cadastro` with a call-to-action to start for free

### Requirement 5: Package Card Display

**User Story:** As a visitor, I want to see detailed information about each package, so that I can make an informed purchase decision.

#### Acceptance Criteria

1. WHEN a BillingOffer is rendered, THE PackageCard SHALL display the offer title, formatted price, credits count, and unit price per resume
2. WHEN a BillingOffer has a discountPercent greater than 0, THE PackageCard SHALL display a discount badge showing the percentage
3. WHEN a BillingOffer is marked as isBestValue, THE PackageCard SHALL render with visual emphasis including a "Melhor valor" label
4. THE PackageCard SHALL display a list of plan highlights generated from the credits count
5. WHEN credits is 10 or more, THE getPlanHighlights function SHALL include "Melhor custo por candidatura" as the third highlight
6. WHEN credits is less than 10, THE getPlanHighlights function SHALL include "Válido por 30 dias" as the third highlight

### Requirement 6: Purchase Flow

**User Story:** As a user, I want to purchase credits directly from the pricing page, so that I can buy packages without navigating away.

#### Acceptance Criteria

1. WHEN a user clicks the buy button on a PackageCard, THE PrecosContent SHALL call startCheckout with the package ID and source "pricing-page"
2. WHEN a user clicks the buy button, THE PrecosContent SHALL track a "clicou_comprar" analytics event with the package ID and source
3. WHILE a checkout is being processed for a specific package, THE PackageCard SHALL display a loading spinner on its buy button and disable interaction
4. WHEN startCheckout returns a checkout URL, THE IntegratedCheckoutSheet SHALL open displaying the embedded Mercado Pago payment interface
5. IF the checkout request fails, THEN THE useIntegratedCheckout hook SHALL display an error toast notification to the user

### Requirement 7: Responsive Layout

**User Story:** As a visitor on any device, I want the pricing page to adapt to my screen size, so that I can browse packages comfortably on mobile, tablet, or desktop.

#### Acceptance Criteria

1. WHEN the viewport is mobile-sized, THE package grid SHALL display in a single column layout
2. WHEN the viewport is tablet-sized, THE package grid SHALL display in a two-column layout
3. WHEN the viewport is desktop-sized, THE package grid SHALL display in a three-column layout

### Requirement 8: Footer Navigation Link

**User Story:** As a visitor, I want to find the pricing page from the site footer, so that I can access pricing information from any page.

#### Acceptance Criteria

1. THE Footer SHALL include a "Preços" link to `/precos` in the "Produto" section
2. WHEN a user clicks the "Preços" footer link, THE Footer SHALL navigate the user to the `/precos` route

### Requirement 9: Analytics Tracking

**User Story:** As a product owner, I want page views and purchase clicks tracked, so that I can measure engagement with the pricing page.

#### Acceptance Criteria

1. WHEN PrecosContent mounts, THE PrecosContent SHALL track a "visualizou_precos_page" analytics event with source "pricing-page"
2. THE PrecosContent SHALL track the page view event only once per mount lifecycle
