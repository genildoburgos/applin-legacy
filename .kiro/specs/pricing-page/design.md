# Design Document: Pricing Page

## Overview

A dedicated `/precos` route that displays all available credit packages fetched from the billing API, highlights the free first resume generation, and allows authenticated users to purchase credits via an embedded checkout flow.

## Main Algorithm/Workflow

```mermaid
sequenceDiagram
    participant User
    participant PrecosPage as /precos (Server Component)
    participant PrecosContent as PrecosContent (Client Component)
    participant useBillingCatalog as useBillingCatalog Hook
    participant useIntegratedCheckout as useIntegratedCheckout Hook
    participant API as Billing API
    participant CheckoutSheet as IntegratedCheckoutSheet

    User->>PrecosPage: Navigate to /precos
    PrecosPage->>PrecosContent: Render client component
    PrecosContent->>useBillingCatalog: Initialize hook
    useBillingCatalog->>API: GET /app-config
    API-->>useBillingCatalog: AppConfigResponse (billingPackages)
    useBillingCatalog-->>PrecosContent: { offers, isLoading, error }
    PrecosContent->>User: Render package cards

    User->>PrecosContent: Click "Comprar" on a package
    PrecosContent->>useIntegratedCheckout: startCheckout(packageId, { source: "pricing-page" })
    useIntegratedCheckout->>API: POST /billing/checkout
    API-->>useIntegratedCheckout: { initPoint, preferenceId }
    useIntegratedCheckout->>CheckoutSheet: Open with checkoutUrl
    CheckoutSheet->>User: Display embedded Mercado Pago checkout
```

## Core Interfaces/Types

```typescript
// File: apps/front/src/app/precos/page.tsx
// Server component — exports metadata, renders PrecosContent

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Preços | Applin",
  description:
    "Veja os pacotes de créditos para gerar currículos adaptados com IA. Primeiro currículo grátis.",
};
```

```typescript
// File: apps/front/src/app/precos/PrecosContent.tsx
// Client component — all interactive logic lives here

interface PackageCardProps {
  offer: BillingOffer;
  isHighlighted: boolean;
  isProcessing: boolean;
  onBuy: (packageId: string) => void;
}
```

## Key Functions with Formal Specifications

### Function 1: PrecosPage (Server Component)

```typescript
// File: apps/front/src/app/precos/page.tsx
export default function PrecosPage(): JSX.Element
```

**Preconditions:**
- Next.js app router resolves `/precos` to this file

**Postconditions:**
- Returns a page shell with `RootHeader`, `<main>` containing `PrecosContent`, and `Footer`
- Exports `metadata` object with title and description for SEO

**Loop Invariants:** N/A

---

### Function 2: PrecosContent (Client Component)

```typescript
// File: apps/front/src/app/precos/PrecosContent.tsx
"use client";

export default function PrecosContent(): JSX.Element
```

**Preconditions:**
- Rendered inside a client boundary
- Network available for API calls

**Postconditions:**
- Calls `useBillingCatalog()` on mount to fetch offers
- Calls `useIntegratedCheckout()` to manage checkout state
- Renders loading skeleton while `isLoading === true`
- Renders error message if `error !== null`
- Renders free CTA banner + paid package cards when data is available
- Renders `IntegratedCheckoutSheet` bound to checkout state

---

### Function 3: selectAllPaidOffers

```typescript
// File: apps/front/src/app/precos/PrecosContent.tsx
function selectAllPaidOffers(offers: BillingOffer[]): BillingOffer[]
```

**Preconditions:**
- `offers` is a valid array (may be empty)

**Postconditions:**
- Returns all offers where `credits > 1`
- Result is sorted ascending by `credits`
- Original array is not mutated

**Loop Invariants:** N/A

---

### Function 4: getPlanHighlights

```typescript
// File: apps/front/src/app/precos/PrecosContent.tsx
function getPlanHighlights(credits: number): string[]
```

**Preconditions:**
- `credits` is a positive integer > 1

**Postconditions:**
- Returns array of 3 strings describing plan benefits
- Third item varies based on `credits >= 10`

---

### Function 5: PackageCard

```typescript
// File: apps/front/src/app/precos/PrecosContent.tsx
function PackageCard({ offer, isHighlighted, isProcessing, onBuy }: PackageCardProps): JSX.Element
```

**Preconditions:**
- `offer` is a valid `BillingOffer` with `credits > 1`
- `onBuy` is a callable function

**Postconditions:**
- Renders card with: title, credits count, formatted price, unit price, discount badge (if > 0), highlights list, buy button
- Buy button calls `onBuy(offer.id)` on click
- Buy button shows spinner when `isProcessing === true`
- Card has visual emphasis (ring + shadow) when `isHighlighted === true`

---

### Function 6: handleBuyClick

```typescript
// Inside PrecosContent
const handleBuyClick = (packageId: string): void
```

**Preconditions:**
- `packageId` is a non-empty string matching a valid offer ID
- `startCheckout` function is available from `useIntegratedCheckout`

**Postconditions:**
- Calls `startCheckout(packageId, { source: "pricing-page", returnUrl: "/precos" })`
- Tracks analytics event `clicou_comprar` with package metadata

## Algorithmic Pseudocode

### PrecosContent Render Logic

```typescript
export default function PrecosContent() {
  // 1. Initialize hooks
  const { offers, isLoading, error, reload } = useBillingCatalog();
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    checkoutUrl,
    preferenceId,
    isProcessingPackage,
    startCheckout,
  } = useIntegratedCheckout();

  // 2. Derive display data
  const paidOffers = selectAllPaidOffers(offers);
  const bestValueId = paidOffers.find((o) => o.isBestValue)?.id ?? null;

  // 3. Handle purchase
  const handleBuyClick = (packageId: string) => {
    trackEvent("clicou_comprar", {
      source: "pricing-page",
      packageId,
    });
    startCheckout(packageId, { source: "pricing-page", returnUrl: "/precos" });
  };

  // 4. Track page view
  useEffect(() => {
    trackEvent("visualizou_precos_page", { source: "pricing-page" });
  }, []);

  // 5. Render
  return (
    <>
      {/* Hero headline */}
      {/* Free CTA banner */}
      {/* Loading / Error / Package grid */}
      {/* IntegratedCheckoutSheet */}
    </>
  );
}
```

### selectAllPaidOffers

```typescript
function selectAllPaidOffers(offers: BillingOffer[]): BillingOffer[] {
  return offers
    .filter((offer) => offer.credits > 1)
    .sort((a, b) => a.credits - b.credits);
}
```

### getPlanHighlights

```typescript
function getPlanHighlights(credits: number): string[] {
  return [
    `${credits} currículos adaptados`,
    "Revisão e edição antes do PDF",
    credits >= 10 ? "Melhor custo por candidatura" : "Válido por 30 dias",
  ];
}
```

## Example Usage

### File: `apps/front/src/app/precos/page.tsx`

```typescript
import type { Metadata } from "next";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import PrecosContent from "./PrecosContent";

export const metadata: Metadata = {
  title: "Preços | Applin",
  description:
    "Veja os pacotes de créditos para gerar currículos adaptados com IA. Primeiro currículo grátis.",
};

export default function PrecosPage() {
  return (
    <div className="min-h-screen bg-background font-sans">
      <RootHeader />
      <main className="container mx-auto max-w-5xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <PrecosContent />
      </main>
      <Footer />
    </div>
  );
}
```

### File: `apps/front/src/app/precos/PrecosContent.tsx`

```typescript
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CheckCircle, Loader2, Sparkles } from "lucide-react";
import { useBillingCatalog } from "@/hooks/useBillingCatalog";
import { useIntegratedCheckout } from "@/hooks/useIntegratedCheckout";
import { IntegratedCheckoutSheet } from "@/components/billing/IntegratedCheckoutSheet";
import { BillingOffer, formatCurrency } from "@/lib/billing";
import { trackEvent } from "@/lib/analytics";

function selectAllPaidOffers(offers: BillingOffer[]): BillingOffer[] {
  return offers
    .filter((offer) => offer.credits > 1)
    .sort((a, b) => a.credits - b.credits);
}

function getPlanHighlights(credits: number): string[] {
  return [
    `${credits} currículos adaptados`,
    "Revisão e edição antes do PDF",
    credits >= 10 ? "Melhor custo por candidatura" : "Válido por 30 dias",
  ];
}

interface PackageCardProps {
  offer: BillingOffer;
  isHighlighted: boolean;
  isProcessing: boolean;
  onBuy: (packageId: string) => void;
}

function PackageCard({ offer, isHighlighted, isProcessing, onBuy }: PackageCardProps) {
  return (
    <article
      className={`relative flex flex-col rounded-lg border p-7 ${
        isHighlighted
          ? "border-primary/50 bg-card shadow-sm ring-1 ring-primary/35"
          : "border-border/70 bg-card/80"
      }`}
    >
      {isHighlighted && (
        <span className="absolute -top-3 left-4 rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
          Melhor valor
        </span>
      )}

      {offer.discountPercent > 0 && (
        <span className="absolute -top-3 right-4 rounded-full bg-green-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
          -{offer.discountPercent}%
        </span>
      )}

      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {offer.title}
      </p>

      <p className="mt-3 text-4xl font-black tracking-tight text-foreground">
        {formatCurrency(offer.price)}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">
        {formatCurrency(offer.unitPrice)} por currículo
      </p>

      <div className="my-5 h-px w-full bg-border" />

      <ul className="mb-6 flex-1 space-y-3">
        {getPlanHighlights(offer.credits).map((h) => (
          <li key={h} className="flex items-start gap-2.5">
            <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span className="text-sm text-muted-foreground">{h}</span>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={() => onBuy(offer.id)}
        disabled={isProcessing}
        className={`mt-auto inline-flex h-11 w-full items-center justify-center rounded-md px-4 text-xs font-bold uppercase tracking-wide transition-colors disabled:opacity-60 ${
          isHighlighted
            ? "bg-primary text-primary-foreground hover:bg-primary/90"
            : "border border-border bg-background text-foreground hover:bg-muted/40"
        }`}
      >
        {isProcessing ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          `Comprar ${offer.credits} créditos`
        )}
      </button>
    </article>
  );
}

export default function PrecosContent() {
  const { offers, isLoading, error } = useBillingCatalog();
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    checkoutUrl,
    preferenceId,
    isProcessingPackage,
    startCheckout,
  } = useIntegratedCheckout();

  const paidOffers = selectAllPaidOffers(offers);
  const bestValueId = paidOffers.find((o) => o.isBestValue)?.id ?? null;

  const handleBuyClick = (packageId: string) => {
    trackEvent("clicou_comprar", { source: "pricing-page", packageId });
    startCheckout(packageId, { source: "pricing-page", returnUrl: "/precos" });
  };

  useEffect(() => {
    trackEvent("visualizou_precos_page", { source: "pricing-page" });
  }, []);

  return (
    <>
      {/* Hero */}
      <div className="mb-12 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
          Preços
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base text-muted-foreground">
          Escolha o pacote ideal para suas candidaturas. Sem assinatura, sem compromisso.
        </p>
      </div>

      {/* Free CTA */}
      <div className="mb-10 flex flex-col items-center justify-between gap-4 rounded-xl border border-primary/30 bg-primary/5 px-6 py-5 sm:flex-row">
        <div className="flex items-center gap-3">
          <Sparkles className="h-5 w-5 text-primary" />
          <div>
            <p className="text-sm font-semibold text-foreground">
              Primeiro currículo grátis
            </p>
            <p className="text-sm text-muted-foreground">
              Crie sua conta e gere 1 currículo adaptado sem pagar nada.
            </p>
          </div>
        </div>
        <Link
          href="/cadastro"
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-primary px-5 text-xs font-bold uppercase tracking-wide text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Começar grátis
        </Link>
      </div>

      {/* Package Grid */}
      {isLoading ? (
        <div className="flex h-48 items-center justify-center rounded-lg border border-border/70 bg-card/50">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">Carregando pacotes...</span>
        </div>
      ) : error ? (
        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive">
          {error}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {paidOffers.map((offer) => (
            <PackageCard
              key={offer.id}
              offer={offer}
              isHighlighted={offer.id === bestValueId}
              isProcessing={isProcessingPackage === offer.id}
              onBuy={handleBuyClick}
            />
          ))}
        </div>
      )}

      {/* Checkout Sheet */}
      <IntegratedCheckoutSheet
        open={isCheckoutOpen}
        onOpenChange={setIsCheckoutOpen}
        checkoutUrl={checkoutUrl}
        preferenceId={preferenceId}
      />
    </>
  );
}
```

### Footer Update: Add "Preços" link

```typescript
// In apps/front/src/components/layout/Footer.tsx
// Add to the "Produto" section <ul>:
<li><Link href="/precos" className="transition-colors duration-300 hover:text-primary">Preços</Link></li>
```

## File Structure

```
apps/front/src/app/precos/
├── page.tsx            # Server component (metadata + shell)
└── PrecosContent.tsx   # Client component (hooks + UI)
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: selectAllPaidOffers correctness

*For any* array of BillingOffer objects, `selectAllPaidOffers` SHALL return only offers with credits > 1, sorted in ascending order by credits, without mutating the original array.

**Validates: Requirements 3.1, 3.2, 3.3**

### Property 2: buildBillingOffers transformation

*For any* valid billing packages record, `buildBillingOffers` SHALL produce BillingOffer objects where unitPrice equals price divided by credits (within rounding tolerance), discountPercent is non-negative, and exactly one offer is marked as isBestValue (when multiple offers exist).

**Validates: Requirements 2.4, 5.2, 5.3**

### Property 3: getPlanHighlights output varies by credits threshold

*For any* positive integer credits > 1, `getPlanHighlights(credits)` SHALL return exactly 3 strings, where the third string is "Melhor custo por candidatura" when credits >= 10 and "Válido por 30 dias" when credits < 10.

**Validates: Requirements 5.4, 5.5, 5.6**

### Property 4: PackageCard renders all required offer fields

*For any* valid BillingOffer, the PackageCard component SHALL render the offer title, formatted price, credits count, and unit price per resume in its output.

**Validates: Requirement 5.1**

### Property 5: PackageCard conditional visual indicators

*For any* BillingOffer with discountPercent > 0, the PackageCard SHALL display a discount badge. *For any* BillingOffer with isBestValue === true, the PackageCard SHALL render with a "Melhor valor" label and visual emphasis.

**Validates: Requirements 5.2, 5.3**

### Property 6: Processing state disables package interaction

*For any* PackageCard whose package ID matches the currently processing package, the buy button SHALL display a loading spinner and be disabled.

**Validates: Requirement 6.3**
