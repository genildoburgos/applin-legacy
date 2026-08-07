import { BadRequestException, InternalServerErrorException } from '@nestjs/common';

export enum UnlockOfferCode {
  PDF_ONLY = 'PDF_ONLY',
  COMPLETE = 'COMPLETE',
  PRO_INTERVIEW = 'PRO_INTERVIEW',
}

export type OfferId =
  | 'resume_complete'
  | 'resume_pdf'
  | 'career_kit'
  | 'PDF_ONLY'
  | 'COMPLETE'
  | 'PRO_INTERVIEW';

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

export const DEFAULT_OFFER_ID: OfferId = 'COMPLETE';

export const OFFERS_CATALOG: readonly OfferCatalogEntry[] = [
  {
    id: 'COMPLETE',
    title: 'Currículo Otimizado (PDF + DOCX + Relatório ATS)',
    enabled: true,
    prices: { BRL: 'BILLING_OFFER_COMPLETE_PRICE_BRL', USD: 'STRIPE_OFFER_COMPLETE_PRICE_USD' },
    deliverables: ['PDF', 'DOCX', 'ATS_REPORT'],
    catalogVersion: 1,
  },
  {
    id: 'PDF_ONLY',
    title: 'Currículo Otimizado (PDF)',
    enabled: true,
    prices: { BRL: 'BILLING_OFFER_PDF_ONLY_PRICE_BRL', USD: 'STRIPE_OFFER_PDF_ONLY_PRICE_USD' },
    deliverables: ['PDF'],
    catalogVersion: 1,
  },
  {
    id: 'PRO_INTERVIEW',
    title: 'Kit de Carreira',
    enabled: false,
    prices: { BRL: 'BILLING_OFFER_PRO_INTERVIEW_PRICE_BRL', USD: 'STRIPE_OFFER_PRO_INTERVIEW_PRICE_USD' },
    deliverables: ['PDF', 'DOCX', 'ATS_REPORT', 'COVER_LETTER', 'INTERVIEW_SCRIPT'],
    catalogVersion: 1,
  },
] as const;

export function resolveOfferSnapshot(
  requestedOfferId: string | undefined,
  currency: OfferCurrency,
): OfferSnapshot {
  let offerId = requestedOfferId ?? DEFAULT_OFFER_ID;
  if (offerId === 'resume_complete') offerId = 'COMPLETE';
  if (offerId === 'resume_pdf') offerId = 'PDF_ONLY';
  if (offerId === 'career_kit') offerId = 'PRO_INTERVIEW';

  const offer = OFFERS_CATALOG.find((candidate) => candidate.id === offerId);
  if (!offer) throw new BadRequestException('Unknown billing offer');
  if (!offer.enabled) throw new BadRequestException('Billing offer is disabled');

  const envName = offer.prices[currency];
  let amountStr = process.env[envName];

  // Fallbacks for environment pricing
  if (!amountStr) {
    if (offerId === 'COMPLETE') {
      amountStr = currency === 'BRL'
        ? process.env.BILLING_MICRO_SAAS_PRICE
        : process.env.STRIPE_MICRO_SAAS_PRICE_USD;
    } else if (offerId === 'PDF_ONLY') {
      amountStr = currency === 'BRL'
        ? process.env.BILLING_RESUME_PDF_PRICE
        : process.env.STRIPE_RESUME_PDF_PRICE_USD;
    } else if (offerId === 'PRO_INTERVIEW') {
      amountStr = currency === 'BRL'
        ? process.env.BILLING_CAREER_KIT_PRICE
        : process.env.STRIPE_CAREER_KIT_PRICE_USD;
    }
  }

  const amount = Number(amountStr);
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new InternalServerErrorException(`${envName} is not configured with a valid value`);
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
  deliverables: OfferDeliverable[] | undefined,
): OfferDeliverable[] {
  return deliverables ?? ['PDF', 'DOCX', 'ATS_REPORT'];
}

