import { StripeService } from '../stripe.service';
import type { BillingService } from '../billing.service';
import type { ResumesService } from '../../resumes/resumes.service';
import type { MailService } from '../../../infrastructure/mail/mail.service';
import { DynamoDBDocumentClient, GetCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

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
    process.env.STRIPE_MICRO_SAAS_PRICE_USD = '9.90';
    process.env.BILLING_MICRO_SAAS_PRICE = '19.00';
    process.env.FRONTEND_URL = 'https://applin.com.br';
    process.env.BILLING_RESUME_PDF_ENABLED = 'true';
  });

  afterEach(() => {
    delete process.env.BILLING_RESUME_PDF_ENABLED;
    delete process.env.STRIPE_RESUME_PDF_PRICE_USD;
    delete process.env.STRIPE_MICRO_SAAS_PRICE_USD;
    delete process.env.BILLING_MICRO_SAAS_PRICE;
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

  it('divergência Stripe vira estado de revisão e retorna sucesso', async () => {
    const dynamo = {
      send: jest.fn().mockImplementation((command) => {
        if (command instanceof GetCommand) {
          return Promise.resolve({
            Item: {
              paymentId: 'ord_mismatch',
              provider: 'stripe',
              status: 'PENDING',
              userId: 'anon_foo',
              email: 'foo@bar.com',
              resumeId: 'resume-1',
              amount: 9.9,
              currency: 'USD',
            },
          });
        }
        return Promise.resolve({});
      }),
    };

    const billing = {
      paymentMatchesOrder: jest.fn().mockReturnValue(false),
      dispatchOfferDelivery: jest.fn(),
    };

    const resumes = {};
    const mail = {};

    const service = new StripeService(
      dynamo as unknown as DynamoDBDocumentClient,
      billing as unknown as BillingService,
      resumes as unknown as ResumesService,
      mail as unknown as MailService,
    );

    const body = Buffer.from(JSON.stringify({
      type: 'checkout.session.completed',
      data: {
        object: {
          client_reference_id: 'ord_mismatch',
          payment_status: 'paid',
          amount_total: 1900,
          currency: 'usd',
          id: 'session_mismatch',
          metadata: {
            isMicroSaas: 'true',
            email: 'foo@bar.com',
            resumeId: 'resume-1',
            templateId: 'linkedin',
          },
        },
      },
    }));

    process.env.SKIP_STRIPE_WEBHOOK_SECRET = '1';
    const result = await service.handleStripeWebhook('sig', body);

    expect(result).toEqual({ received: true });
    expect(billing.dispatchOfferDelivery).not.toHaveBeenCalled();

    // Verify it updated the transaction state to mismatch
    const updateCall = dynamo.send.mock.calls.find(([cmd]) => cmd instanceof UpdateCommand);
    expect(updateCall).toBeDefined();
    const updateInput = updateCall[0].input;
    expect(updateInput.ExpressionAttributeValues[':mismatch']).toBe('PAYMENT_AMOUNT_MISMATCH');
    expect(updateInput.ExpressionAttributeValues[':stripeSessionId']).toBe('session_mismatch');
  });
});

