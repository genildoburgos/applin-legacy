const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
});

const MICRO_SAAS_PRICE_ENV = parseFloat(process.env.NEXT_PUBLIC_MICRO_SAAS_PRICE ?? '');
const MICRO_SAAS_PRICE_BR = Number.isFinite(MICRO_SAAS_PRICE_ENV) && MICRO_SAAS_PRICE_ENV > 0
  ? MICRO_SAAS_PRICE_ENV
  : 19.00;

export const MICRO_SAAS_PRICE = MICRO_SAAS_PRICE_BR;
export const MICRO_SAAS_PRICE_LABEL = formatCurrency(MICRO_SAAS_PRICE);

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatDynamicCurrency(lang: string, multiplier: number = 1): string {
  const value = MICRO_SAAS_PRICE * multiplier;
  return lang.startsWith('en')
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BRL' }).format(value)
    : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export function formatCreditsExpiry(creditsExpiry: string | null): string {
  if (!creditsExpiry) return 'Validade não informada';

  const expiryDate = new Date(creditsExpiry);
  if (Number.isNaN(expiryDate.getTime())) return 'Validade não informada';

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

const COMPLETE_PRICE_BR = parseFloat(process.env.NEXT_PUBLIC_OFFER_COMPLETE_PRICE_BRL ?? '') || MICRO_SAAS_PRICE_BR;
const PDF_ONLY_PRICE_BR = parseFloat(process.env.NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_BRL ?? '') || 9.90;

export const OFFERS_PRICING = {
  COMPLETE: COMPLETE_PRICE_BR,
  PDF_ONLY: PDF_ONLY_PRICE_BR,
};

export type BillingOfferCode = 'COMPLETE' | 'PDF_ONLY';
export type PlanId = 'CURRICULUM_PRO' | 'APPLICATION_KIT' | 'INTERVIEW_KIT';

const PLAN_PRICING: Record<PlanId, number> = {
  CURRICULUM_PRO: 19,
  APPLICATION_KIT: 37,
  INTERVIEW_KIT: 67,
};

export function formatPlanPrice(planId: PlanId, lang: string): string {
  const amount = PLAN_PRICING[planId];
  return lang.startsWith('en')
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BRL' }).format(amount)
    : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount);
}

export function getOfferPrice(offerCode: BillingOfferCode): number {
  return OFFERS_PRICING[offerCode] ?? (offerCode === 'PDF_ONLY' ? 9.90 : 19.00);
}

export function formatOfferPrice(
  offerCode: BillingOfferCode,
  lang: string,
  multiplier: number = 1
): string {
  const amount = getOfferPrice(offerCode) * multiplier;
  return lang.startsWith('en')
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BRL' }).format(amount)
    : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount);
}
