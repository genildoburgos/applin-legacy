import { BadRequestException } from '@nestjs/common';

export type OfferId = 'resume_complete' | 'resume_pdf' | 'career_kit';
export type OfferCurrency = 'BRL' | 'USD';
export type OfferDeliverable =
  | 'PDF'
  | 'DOCX'
  | 'ATS_REPORT'
  | 'COVER_LETTER'
  | 'INTERVIEW_SCRIPT';

export interface OfferCatalogEntry {
  id: OfferId;
  title: string;
  enabled: boolean;
  prices: Record<OfferCurrency, string>;
  deliverables: readonly OfferDeliverable[];
  catalogVersion: number;
}

export interface OfferSnapshot {
  offerId: OfferId;
  offerTitle: string;
  amount: number;
  currency: OfferCurrency;
  deliverables: OfferDeliverable[];
  catalogVersion: number;
}

export const DEFAULT_OFFER_ID: OfferId = 'resume_complete';

export const OFFERS_CATALOG: readonly OfferCatalogEntry[] = [
  {
    id: 'resume_complete',
    title: 'Currículo Otimizado (PDF + DOCX + Relatório ATS)',
    enabled: true,
    prices: { BRL: 'BILLING_MICRO_SAAS_PRICE', USD: 'STRIPE_MICRO_SAAS_PRICE_USD' },
    deliverables: ['PDF', 'DOCX', 'ATS_REPORT'],
    catalogVersion: 1,
  },
  {
    id: 'resume_pdf',
    title: 'Currículo Otimizado (PDF)',
    enabled: true,
    prices: { BRL: 'BILLING_RESUME_PDF_PRICE', USD: 'STRIPE_RESUME_PDF_PRICE_USD' },
    deliverables: ['PDF'],
    catalogVersion: 1,
  },
  {
    id: 'career_kit',
    title: 'Kit de Carreira',
    enabled: false,
    prices: { BRL: 'BILLING_CAREER_KIT_PRICE', USD: 'STRIPE_CAREER_KIT_PRICE_USD' },
    deliverables: ['PDF', 'DOCX', 'ATS_REPORT', 'COVER_LETTER', 'INTERVIEW_SCRIPT'],
    catalogVersion: 1,
  },
] as const;

export function resolveOfferSnapshot(
  requestedOfferId: string | undefined,
  currency: OfferCurrency,
): OfferSnapshot {
  const offerId = (requestedOfferId ?? DEFAULT_OFFER_ID) as OfferId;
  const offer = OFFERS_CATALOG.find((candidate) => candidate.id === offerId);
  if (!offer) throw new BadRequestException('Unknown billing offer');

  const isEnabled = offer.id === 'resume_pdf'
    ? process.env.BILLING_RESUME_PDF_ENABLED === 'true'
    : offer.enabled;
  if (!isEnabled) throw new BadRequestException('Billing offer is disabled');

  const envName = offer.prices[currency];
  const envVal = process.env[envName];
  const amount = envVal ? Number(envVal) : NaN;
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new BadRequestException(`Offer price for currency ${currency} is not configured`);
  }

  return {
    offerId: offer.id,
    offerTitle: offer.title,
    amount,
    currency,
    deliverables: [...offer.deliverables],
    catalogVersion: offer.catalogVersion,
  };
}

export function legacyDeliverables(
  deliverables: readonly OfferDeliverable[] | OfferDeliverable[] | undefined,
): OfferDeliverable[] {
  return deliverables && deliverables.length > 0
    ? [...deliverables]
    : ['PDF', 'DOCX', 'ATS_REPORT'];
}

