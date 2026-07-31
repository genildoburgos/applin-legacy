import { StripeService } from '../stripe.service';
import type { BillingService } from '../billing.service';
import type { ResumesService } from '../../resumes/resumes.service';
import type { MailService } from '../../../infrastructure/mail/mail.service';
import type { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

const stripeSessionCreateMock = jest.fn();
jest.mock('stripe', () => ({
  __esModule: true,
  default: jest.fn().mockImplementation(() => ({
    checkout: { sessions: { create: stripeSessionCreateMock } },
    webhooks: { constructEvent: jest.fn() },
  })),
}));

describe('StripeService offers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.STRIPE_SECRET_KEY = 'sk_test';
    process.env.STRIPE_RESUME_PDF_PRICE_USD = '6';
    process.env.FRONTEND_URL = 'https://applin.com.br';
  });

  it('usa preco, titulo, metadata e snapshot USD da oferta resume_pdf', async () => {
    stripeSessionCreateMock.mockResolvedValue({ id: 'cs_pdf', url: 'https://stripe.test/pdf' });
    const dynamo = { send: jest.fn().mockResolvedValue({}) };
    const billing = {
      tryCreateTransactionRecord: jest.fn().mockResolvedValue(true),
      persistCheckoutDetailsWithRetry: jest.fn().mockResolvedValue(undefined),
    };
    const resumes = { getPublicResumeCheckoutContext: jest.fn().mockResolvedValue({
      email: 'foo@bar.com', publicUserId: 'anon_foo', templateId: 'linkedin',
    }) };
    const mail = { sendOrderCreatedEmail: jest.fn().mockResolvedValue(undefined) };
    const service = new StripeService(
      dynamo as unknown as DynamoDBDocumentClient,
      billing as unknown as BillingService,
      resumes as unknown as ResumesService,
      mail as unknown as MailService,
    );

    await service.createStripeCheckoutSession({
      email: 'foo@bar.com', resumeId: 'resume-1', publicEditToken: 'token-1',
      billingRegion: 'US', offerId: 'resume_pdf',
    });

    expect(billing.tryCreateTransactionRecord).toHaveBeenCalledWith(expect.objectContaining({
      offerId: 'resume_pdf', amount: 6, currency: 'USD', deliverables: ['PDF'], catalogVersion: 1,
    }));
    expect(stripeSessionCreateMock).toHaveBeenCalledWith(expect.objectContaining({
      line_items: [{ price_data: expect.objectContaining({
        currency: 'usd', unit_amount: 600,
        product_data: { name: 'Currículo Otimizado (PDF)' },
      }), quantity: 1 }],
      metadata: expect.objectContaining({ offerId: 'resume_pdf', catalogVersion: '1' }),
    }));
  });
});
