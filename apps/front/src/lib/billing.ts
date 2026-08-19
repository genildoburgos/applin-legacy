const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
});

const MICRO_SAAS_PRICE_ENV = parseFloat(process.env.NEXT_PUBLIC_MICRO_SAAS_PRICE ?? '');
const MICRO_SAAS_PRICE_BR = Number.isFinite(MICRO_SAAS_PRICE_ENV) && MICRO_SAAS_PRICE_ENV > 0
  ? MICRO_SAAS_PRICE_ENV
  : 19.00;

const MICRO_SAAS_PRICE_USD_ENV = parseFloat(process.env.NEXT_PUBLIC_MICRO_SAAS_PRICE_USD ?? '');
const MICRO_SAAS_PRICE_USD = Number.isFinite(MICRO_SAAS_PRICE_USD_ENV) && MICRO_SAAS_PRICE_USD_ENV > 0
  ? MICRO_SAAS_PRICE_USD_ENV
  : 9.90;

export const PRICING_CONFIG = {
  BR: {
    currency: 'BRL',
    amount: MICRO_SAAS_PRICE_BR,
    provider: 'mercadopago',
  },
  US: {
    currency: 'USD',
    amount: MICRO_SAAS_PRICE_USD,
    provider: 'stripe',
  },
};

export const MICRO_SAAS_PRICE = PRICING_CONFIG.BR.amount;
export const MICRO_SAAS_PRICE_LABEL = formatCurrency(MICRO_SAAS_PRICE);

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatDynamicCurrency(region: 'BR' | 'US', lang: string, multiplier: number = 1): string {
  const config = PRICING_CONFIG[region];
  const value = config.amount * multiplier;

  if (config.currency === 'USD') {
    return lang.startsWith('es') 
      ? `USD ${new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2 }).format(value)}`
      : `$${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(value)} USD`;
  }
  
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
const COMPLETE_PRICE_USD = parseFloat(process.env.NEXT_PUBLIC_OFFER_COMPLETE_PRICE_USD ?? '') || MICRO_SAAS_PRICE_USD;

const PDF_ONLY_PRICE_BR = parseFloat(process.env.NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_BRL ?? '') || 9.90;
const PDF_ONLY_PRICE_USD = parseFloat(process.env.NEXT_PUBLIC_OFFER_PDF_ONLY_PRICE_USD ?? '') || 4.90;

const PRO_INTERVIEW_PRICE_BR = parseFloat(process.env.NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_BRL ?? '') || 67.00;
const PRO_INTERVIEW_PRICE_USD = parseFloat(process.env.NEXT_PUBLIC_OFFER_PRO_INTERVIEW_PRICE_USD ?? '') || 14.90;

export const OFFERS_PRICING = {
  COMPLETE: { BR: COMPLETE_PRICE_BR, US: COMPLETE_PRICE_USD },
  PDF_ONLY: { BR: PDF_ONLY_PRICE_BR, US: PDF_ONLY_PRICE_USD },
  PRO_INTERVIEW: { BR: PRO_INTERVIEW_PRICE_BR, US: PRO_INTERVIEW_PRICE_USD },
};

export type BillingOfferCode = 'COMPLETE' | 'PDF_ONLY' | 'PRO_INTERVIEW';
export type BillingRegion = 'BR' | 'US';
export type PlanId = 'CURRICULUM_PRO' | 'APPLICATION_KIT' | 'INTERVIEW_KIT';

const PLAN_PRICING: Record<PlanId, { BR: number; US: number }> = {
  CURRICULUM_PRO: { BR: 19, US: 9.90 },
  APPLICATION_KIT: { BR: 37, US: 19.90 },
  INTERVIEW_KIT: { BR: 67, US: 34.90 },
};

export function formatPlanPrice(planId: PlanId, region: BillingRegion, lang: string): string {
  const amount = PLAN_PRICING[planId][region];
  const config = PRICING_CONFIG[region];

  if (config.currency === 'USD') {
    return lang.startsWith('es')
      ? `USD ${new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2 }).format(amount)}`
      : `$${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(amount)} USD`;
  }

  return lang.startsWith('en')
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BRL' }).format(amount)
    : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount);
}

export function getOfferPrice(
  offerCode: BillingOfferCode,
  region: BillingRegion,
): number {
  return OFFERS_PRICING[offerCode]?.[region] ?? (offerCode === 'PDF_ONLY' ? 9.90 : 19.00);
}

export function formatOfferPrice(
  offerCode: BillingOfferCode,
  region: BillingRegion,
  lang: string,
  multiplier: number = 1
): string {
  const amount = getOfferPrice(offerCode, region) * multiplier;
  const config = PRICING_CONFIG[region];

  if (config.currency === 'USD') {
    return lang.startsWith('es')
      ? `USD ${new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2 }).format(amount)}`
      : `$${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2 }).format(amount)} USD`;
  }

  return lang.startsWith('en')
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'BRL' }).format(amount)
    : new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(amount);
}
