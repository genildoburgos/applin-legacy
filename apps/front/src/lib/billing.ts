import { BillingPackage } from '@/types';

export interface BillingOffer extends BillingPackage {
  id: string;
  unitPrice: number;
  discountPercent: number;
  isBestValue: boolean;
}

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
});

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatCreditsExpiry(creditsExpiry: string | null): string {
  if (!creditsExpiry) return 'Validade nao informada';

  const expiryDate = new Date(creditsExpiry);
  if (Number.isNaN(expiryDate.getTime())) return 'Validade nao informada';

  const diffMs = expiryDate.getTime() - Date.now();
  if (diffMs <= 0) return 'Expirado';

  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const formattedDate = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(expiryDate);

  if (daysLeft <= 1) return `Expira hoje (${formattedDate})`;
  return `Expira em ${daysLeft} dias (${formattedDate})`;
}

export function buildBillingOffers(packages: Record<string, BillingPackage> | undefined): BillingOffer[] {
  if (!packages) return [];

  const offers = Object.entries(packages)
    .map(([id, pkg]) => ({
      id,
      ...pkg,
      unitPrice: pkg.price / Math.max(pkg.credits, 1),
      discountPercent: 0,
      isBestValue: false,
    }))
    .sort((a, b) => a.credits - b.credits);

  if (offers.length === 0) return offers;

  const baseUnitPrice = offers[0].unitPrice;
  const bestUnitPrice = Math.min(...offers.map((offer) => offer.unitPrice));

  return offers.map((offer) => {
    const rawDiscount = baseUnitPrice > 0 ? (1 - offer.unitPrice / baseUnitPrice) * 100 : 0;
    return {
      ...offer,
      discountPercent: Math.max(0, Math.round(rawDiscount)),
      isBestValue: Math.abs(offer.unitPrice - bestUnitPrice) < 0.0001,
    };
  });
}
