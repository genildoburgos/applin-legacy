import { resolveServiceProductSnapshot } from './product.catalog';

describe('service product catalog', () => {
  const previous = process.env.BILLING_SERVICE_COVER_LETTER_PRICE_BRL;

  afterEach(() => {
    if (previous === undefined) delete process.env.BILLING_SERVICE_COVER_LETTER_PRICE_BRL;
    else process.env.BILLING_SERVICE_COVER_LETTER_PRICE_BRL = previous;
  });

  it('resolves atomic services and their requirements', () => {
    const snapshot = resolveServiceProductSnapshot('COVER_LETTER');

    expect(snapshot).toEqual(expect.objectContaining({
      productId: 'COVER_LETTER',
      kind: 'SERVICE',
      amountInCents: 1500,
      requiresJobDescription: true,
    }));
  });

  it('resolves a kit using the same catalog as the atomic services', () => {
    const snapshot = resolveServiceProductSnapshot('INTERVIEW_KIT');

    expect(snapshot.kind).toBe('KIT');
    expect(snapshot.entitlements).toContain('COVER_LETTER');
    expect(snapshot.entitlements).toContain('INTERVIEW_QUESTIONS');
  });

  it('accepts legacy identifiers during migration', () => {
    expect(resolveServiceProductSnapshot('COMPLETE').productId).toBe('RESUME_OPTIMIZATION');
    expect(resolveServiceProductSnapshot('resume_pdf').productId).toBe('RESUME_PDF');
  });

  it('uses the service-specific environment price when configured', () => {
    process.env.BILLING_SERVICE_COVER_LETTER_PRICE_BRL = '21.50';

    expect(resolveServiceProductSnapshot('COVER_LETTER').amountInCents).toBe(2150);
  });
});
