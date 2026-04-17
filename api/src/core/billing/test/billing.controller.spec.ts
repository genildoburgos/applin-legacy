import { BillingController } from '../billing.controller';
import { BillingService } from '../billing.service';

describe('BillingController', () => {
  const billingServiceMock = {
    createCheckoutPreference: jest.fn(),
    handleWebhookNotification: jest.fn(),
    getHistory: jest.fn(),
  };

  const controller = new BillingController(
    billingServiceMock as unknown as BillingService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.MERCADO_PAGO_WEBHOOK_SECRET = 'test-webhook-secret';
  });

  it('returns billing history for authenticated user', async () => {
    billingServiceMock.getHistory.mockResolvedValue({
      items: [
        {
          paymentId: 'pay-1',
          provider: 'mercado_pago',
          status: 'APPROVED_CREDITED',
          credits: 3,
          packageId: 'pack_popular',
          packageTitle: '3 Currículos Otimizados',
          createdAt: 10,
          updatedAt: 12,
        },
      ],
      nextCursor: null,
    });

    const result = await controller.history(
      { user: { id: 'user-1' } } as never,
      { limit: 20, cursor: undefined },
    );

    expect(billingServiceMock.getHistory).toHaveBeenCalledWith('user-1', {
      limit: 20,
      cursor: undefined,
    });
    expect(result.items).toHaveLength(1);
    expect(result.items[0].paymentId).toBe('pay-1');
  });

  it('accepts webhook when secret is valid in header', async () => {
    billingServiceMock.handleWebhookNotification.mockResolvedValue({
      received: true,
      credited: true,
    });

    const result = await controller.webhook(
      {
        headers: {
          'x-request-id': 'req-1',
          'x-webhook-secret': 'test-webhook-secret',
        },
      } as never,
      {
        type: 'payment',
        data: { id: 'pay-1' },
      },
      {},
    );

    expect(billingServiceMock.handleWebhookNotification).toHaveBeenCalledWith({
      type: 'payment',
      data: { id: 'pay-1' },
      requestId: 'req-1',
    });
    expect(result).toEqual({ received: true, credited: true });
  });

  it('rejects webhook when secret is invalid', async () => {
    await expect(
      controller.webhook(
        {
          headers: {
            'x-request-id': 'req-2',
            'x-webhook-secret': 'wrong-secret',
          },
        } as never,
        { type: 'payment', data: { id: 'pay-2' } },
        {},
      ),
    ).rejects.toThrow('Invalid webhook secret');

    expect(billingServiceMock.handleWebhookNotification).not.toHaveBeenCalled();
  });
});
