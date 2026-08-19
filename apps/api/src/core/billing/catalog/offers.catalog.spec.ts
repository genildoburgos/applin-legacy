import { BadRequestException } from '@nestjs/common';
import { resolveOfferSnapshot } from './offers.catalog';

describe('offers catalog', () => {
  beforeEach(() => {
    process.env.BILLING_MICRO_SAAS_PRICE = '19';
    process.env.STRIPE_MICRO_SAAS_PRICE_USD = '9.90';
    process.env.BILLING_RESUME_PDF_PRICE = '9.90';
    process.env.STRIPE_RESUME_PDF_PRICE_USD = '6';
    process.env.BILLING_OFFER_PRO_INTERVIEW_PRICE_BRL = '67';
  });

  it('usa resume_complete quando offerId nao e informado', () => {
    expect(resolveOfferSnapshot(undefined, 'BRL')).toEqual(expect.objectContaining({
      offerId: 'COMPLETE', amount: 19, currency: 'BRL',
      deliverables: ['PDF', 'DOCX', 'ATS_REPORT'],
    }));
  });

  it.each(['unknown']) (
    'rejeita oferta inexistente ou desabilitada: %s',
    (offerId) => {
      expect(() => resolveOfferSnapshot(offerId, 'BRL')).toThrow(BadRequestException);
    },
  );

  it('resolve resume_pdf com precos controlados pelo backend', () => {
    expect(resolveOfferSnapshot('resume_pdf', 'BRL')).toEqual(expect.objectContaining({
      offerId: 'PDF_ONLY', amount: 9.9, currency: 'BRL', deliverables: ['PDF'],
    }));
    expect(resolveOfferSnapshot('resume_pdf', 'USD')).toEqual(expect.objectContaining({
      offerId: 'PDF_ONLY', amount: 6, currency: 'USD', deliverables: ['PDF'],
    }));
  });

  it('resolve o plano de candidatura com entrevista quando configurado', () => {
    expect(resolveOfferSnapshot('career_kit', 'BRL')).toEqual(expect.objectContaining({
      offerId: 'PRO_INTERVIEW', amount: 67, currency: 'BRL',
      deliverables: ['PDF', 'DOCX', 'ATS_REPORT', 'COVER_LETTER', 'INTERVIEW_SCRIPT'],
    }));
  });
});
