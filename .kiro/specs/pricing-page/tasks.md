# Implementation Plan: Pricing Page

## Overview

Create a dedicated `/precos` route that displays all available credit packages fetched from the billing API, highlights the free first resume generation, and allows authenticated users to purchase credits via the existing integrated checkout flow. The page reuses existing hooks (`useBillingCatalog`, `useIntegratedCheckout`) and components (`IntegratedCheckoutSheet`, `RootHeader`, `Footer`).

## Tasks

- [ ] 1. Create `/precos` server component page shell
  - [ ] 1.1 Create `apps/front/src/app/precos/page.tsx`
    - Export `metadata` with title "Preços | Applin" and description mentioning credit packages and free first resume
    - Render `RootHeader` at top, `<main>` wrapping `PrecosContent`, and `Footer` at bottom
    - Use container layout: `container mx-auto max-w-5xl px-4 pb-24 pt-32 sm:px-6 lg:px-8`
    - _Requirements: 1.1, 1.2, 1.3_

- [ ] 2. Create `PrecosContent` client component
  - [ ] 2.1 Create `apps/front/src/app/precos/PrecosContent.tsx` with core structure
    - Add `"use client"` directive
    - Import and call `useBillingCatalog()` to get `offers`, `isLoading`, `error`
    - Import and call `useIntegratedCheckout()` to get checkout state and `startCheckout`
    - Implement `selectAllPaidOffers` helper: filter offers with `credits > 1`, sort ascending by credits
    - Derive `bestValueId` from the first offer where `isBestValue === true`
    - Track `visualizou_precos_page` analytics event on mount (once via `useEffect`)
    - _Requirements: 2.1, 2.4, 3.1, 3.2, 3.3, 9.1, 9.2_

  - [ ] 2.2 Implement hero section and Free CTA banner
    - Render heading "Preços" with subtitle about choosing the ideal package
    - Render Free CTA banner with Sparkles icon, message about first free resume, and Link to `/cadastro`
    - Banner always visible regardless of loading/error state
    - _Requirements: 4.1, 4.2, 4.3_

  - [ ] 2.3 Implement loading, error, and package grid states
    - Show loading skeleton with spinner while `isLoading === true`
    - Show error message in destructive styling if `error !== null`
    - Render responsive grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`) of `PackageCard` components
    - _Requirements: 2.2, 2.3, 7.1, 7.2, 7.3_

  - [ ] 2.4 Implement `PackageCard` component
    - Display offer title, formatted price, credits count, unit price per resume
    - Show discount badge when `discountPercent > 0`
    - Show "Melhor valor" label and visual emphasis (ring + shadow) when `isHighlighted`
    - Render plan highlights via `getPlanHighlights(credits)` with CheckCircle icons
    - Render buy button that calls `onBuy(offer.id)` on click
    - Show spinner and disable button when `isProcessing === true`
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 6.3_

  - [ ] 2.5 Implement `handleBuyClick` and wire checkout sheet
    - `handleBuyClick` tracks `clicou_comprar` event with packageId and source
    - Calls `startCheckout(packageId, { source: "pricing-page", returnUrl: "/precos" })`
    - Render `IntegratedCheckoutSheet` bound to `isCheckoutOpen`, `checkoutUrl`, `preferenceId`
    - _Requirements: 6.1, 6.2, 6.4, 6.5_

- [ ] 3. Checkpoint - Verify pricing page renders correctly
  - Ensure all components render correctly, the page loads packages, and checkout flow triggers. Ask the user if questions arise.

- [ ] 4. Add "Preços" link to Footer
  - [ ] 4.1 Update `apps/front/src/components/layout/Footer.tsx`
    - Add `<li><Link href="/precos">Preços</Link></li>` to the "Produto" section
    - Use identical styling: `className="transition-colors duration-300 hover:text-primary"`
    - _Requirements: 8.1, 8.2_

- [ ] 5. Final checkpoint
  - Ensure all tests pass, the `/precos` route is accessible, footer link navigates correctly. Ask the user if questions arise.

## Notes

- No property-based tests included — this is a straightforward presentational page reusing existing hooks and components
- All billing data comes from the existing `useBillingCatalog` hook (fetches from `/app-config`)
- Checkout flow reuses the existing `useIntegratedCheckout` hook and `IntegratedCheckoutSheet` component
- The design document contains complete TypeScript/React code for all components
- Each task references specific requirements for traceability
