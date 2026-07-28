import { BadRequestException } from '@nestjs/common';
import { resolveOfferSnapshot } from '../offer-catalog';

describe('offer catalog availability', () => {
  afterEach(() => {
    delete process.env.BILLING_RESUME_PDF_PRICE;
    delete process.env.BILLING_RESUME_PDF_ENABLED;
  });

  it('returns 400 semantics when resume_pdf has no configured price', () => {
    expect(() => resolveOfferSnapshot('resume_pdf', 'BRL')).toThrow(BadRequestException);
  });

  it('keeps resume_complete available with its complete deliverables', () => {
    expect(resolveOfferSnapshot('resume_complete', 'BRL')).toMatchObject({
      offerId: 'resume_complete',
      deliverables: ['PDF', 'DOCX', 'ATS_REPORT'],
      currency: 'BRL',
    });
  });
});
