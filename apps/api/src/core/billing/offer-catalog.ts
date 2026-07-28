import { BadRequestException } from '@nestjs/common';

export type OfferId = 'resume_complete' | 'resume_pdf' | 'career_kit';
export type Deliverable = 'PDF' | 'DOCX' | 'ATS_REPORT';
export type BillingCurrency = 'BRL' | 'USD';

export interface OfferSnapshot {
  offerId: OfferId;
  deliverables: Deliverable[];
  catalogVersion: string;
  amount: number;
  currency: BillingCurrency;
  title: string;
}

const CATALOG_VERSION = '2026-07-28';

function positiveEnv(name: string): number | undefined {
  const value = Number.parseFloat(process.env[name] ?? '');
  return Number.isFinite(value) && value > 0 ? value : undefined;
}

function enabled(name: string): boolean {
  return ['1', 'true', 'yes', 'on'].includes(
    (process.env[name] ?? '').trim().toLowerCase(),
  );
}

export function resolveOfferSnapshot(
  requestedOfferId: string | undefined,
  currency: BillingCurrency,
): OfferSnapshot {
  const offerId = (requestedOfferId ?? 'resume_complete') as OfferId;
  if (!['resume_complete', 'resume_pdf', 'career_kit'].includes(offerId)) {
    throw new BadRequestException('Offer is unavailable');
  }

  if (offerId === 'career_kit') {
    throw new BadRequestException('Offer is unavailable');
  }

  const amount =
    offerId === 'resume_complete'
      ? positiveEnv(currency === 'BRL' ? 'BILLING_MICRO_SAAS_PRICE' : 'STRIPE_MICRO_SAAS_PRICE_USD')
      : positiveEnv(currency === 'BRL' ? 'BILLING_RESUME_PDF_PRICE' : 'STRIPE_RESUME_PDF_PRICE_USD');
  const explicitlyEnabled =
    offerId === 'resume_pdf' && enabled('BILLING_RESUME_PDF_ENABLED');

  // The established complete offer keeps its historical safe defaults. New
  // offers must be deliberately priced (or explicitly feature-enabled).
  const completeAmount = positiveEnv(
    currency === 'BRL' ? 'BILLING_MICRO_SAAS_PRICE' : 'STRIPE_MICRO_SAAS_PRICE_USD',
  );
  const resolvedAmount = amount ??
    (offerId === 'resume_complete' || explicitlyEnabled
      ? (completeAmount ?? (currency === 'BRL' ? 19 : 9.9))
      : undefined);
  if (!resolvedAmount || (offerId === 'resume_pdf' && !amount && !explicitlyEnabled)) {
    throw new BadRequestException('Offer has no valid price configuration');
  }

  return {
    offerId,
    deliverables:
      offerId === 'resume_pdf' ? ['PDF'] : ['PDF', 'DOCX', 'ATS_REPORT'],
    catalogVersion: CATALOG_VERSION,
    amount: resolvedAmount,
    currency,
    title:
      offerId === 'resume_pdf'
        ? 'Currículo Otimizado (PDF)'
        : 'Currículo Otimizado (PDF + DOCX + Relatório ATS)',
  };
}

export function legacyDeliverables(
  deliverables: Deliverable[] | undefined,
): Deliverable[] {
  return deliverables ?? ['PDF', 'DOCX', 'ATS_REPORT'];
}
