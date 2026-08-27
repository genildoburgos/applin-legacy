import { BadRequestException } from '@nestjs/common';
import { resolveOfferSnapshot } from './offers.catalog';

describe('offers catalog', () => {
  beforeEach(() => {
    process.env.BILLING_SERVICE_RESUME_OPTIMIZATION_PRICE_BRL = '19';
    process.env.BILLING_SERVICE_RESUME_PDF_PRICE_BRL = '9.90';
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

  it('resolve resume_pdf com precos controlados pelo backend e rejeita USD', () => {
    expect(resolveOfferSnapshot('resume_pdf', 'BRL')).toEqual(expect.objectContaining({
      offerId: 'PDF_ONLY', amount: 9.9, currency: 'BRL', deliverables: ['PDF'],
    }));
    expect(() => resolveOfferSnapshot('resume_pdf', 'USD')).toThrow(BadRequestException);
  });

  it('rejeita o kit de carreira legado enquanto não houver entrega correspondente', () => {
    expect(() => resolveOfferSnapshot('career_kit', 'BRL')).toThrow(BadRequestException);
  });
});
