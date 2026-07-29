import { BadRequestException } from '@nestjs/common';
import { resolveOfferSnapshot } from './offers.catalog';

describe('offers catalog', () => {
  beforeEach(() => {
    process.env.BILLING_MICRO_SAAS_PRICE = '19';
    process.env.STRIPE_MICRO_SAAS_PRICE_USD = '9.90';
    process.env.BILLING_RESUME_PDF_PRICE = '12';
    process.env.STRIPE_RESUME_PDF_PRICE_USD = '6';
    process.env.BILLING_RESUME_PDF_ENABLED = 'true';
  });

  afterEach(() => {
    delete process.env.BILLING_RESUME_PDF_ENABLED;
    delete process.env.BILLING_RESUME_PDF_PRICE;
    delete process.env.STRIPE_RESUME_PDF_PRICE_USD;
  });

  it('usa resume_complete quando offerId nao e informado', () => {
    expect(resolveOfferSnapshot(undefined, 'BRL')).toEqual(expect.objectContaining({
      offerId: 'resume_complete', amount: 19, currency: 'BRL',
      deliverables: ['PDF', 'DOCX', 'ATS_REPORT'],
    }));
  });

  it.each(['unknown', 'career_kit'])(
    'rejeita oferta inexistente ou desabilitada: %s',
    (offerId) => {
      expect(() => resolveOfferSnapshot(offerId, 'BRL')).toThrow(BadRequestException);
    },
  );

  it('resolve resume_pdf com precos controlados pelo backend', () => {
    expect(resolveOfferSnapshot('resume_pdf', 'USD')).toEqual(expect.objectContaining({
      offerId: 'resume_pdf', amount: 6, currency: 'USD', deliverables: ['PDF'],
    }));
  });

  it('resume_pdf sem flag retorna 400', () => {
    process.env.BILLING_RESUME_PDF_ENABLED = 'false';
    expect(() => resolveOfferSnapshot('resume_pdf', 'BRL')).toThrow(BadRequestException);
  });

  it('resume_pdf com flag e sem preço retorna 400', () => {
    process.env.BILLING_RESUME_PDF_ENABLED = 'true';
    delete process.env.BILLING_RESUME_PDF_PRICE;
    expect(() => resolveOfferSnapshot('resume_pdf', 'BRL')).toThrow(BadRequestException);
  });

  it('resume_pdf com flag e preço válido funciona', () => {
    process.env.BILLING_RESUME_PDF_ENABLED = 'true';
    process.env.BILLING_RESUME_PDF_PRICE = '12';
    const snapshot = resolveOfferSnapshot('resume_pdf', 'BRL');
    expect(snapshot.amount).toBe(12);
    expect(snapshot.offerId).toBe('resume_pdf');
  });
});
