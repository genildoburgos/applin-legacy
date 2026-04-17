import { createHmac } from 'crypto';
import { BillingController } from '../billing.controller';
import { BillingService } from '../billing.service';

describe('BillingController', () => {
  const signatureSecret = 'mp_signature_test_secret';

  const signWebhook = (paymentId: string, requestId: string, ts: string): string => {
    const manifest = `id:${paymentId};request-id:${requestId};ts:${ts};`;
    const digest = createHmac('sha256', signatureSecret)
      .update(manifest)
      .digest('hex');
    return `ts=${ts},v1=${digest}`;
  };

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
    process.env.MERCADO_PAGO_WEBHOOK_SIGNATURE_KEY = signatureSecret;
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

  it('accepts webhook when signature is valid', async () => {
    billingServiceMock.handleWebhookNotification.mockResolvedValue({
      received: true,
      credited: true,
    });

    const paymentId = 'pay-1';
    const requestId = 'req-1';
    const ts = '1712345678';
    const result = await controller.webhook(
      {
        headers: {
          'x-request-id': requestId,
          'x-signature': signWebhook(paymentId, requestId, ts),
        },
      } as never,
      {
        type: 'payment',
        data: { id: paymentId },
      },
      {},
    );

    expect(billingServiceMock.handleWebhookNotification).toHaveBeenCalledWith({
      type: 'payment',
      data: { id: paymentId },
      requestId,
    });
    expect(result).toEqual({ received: true, credited: true });
  });

  it('rejects webhook when signature is invalid', async () => {
    await expect(
      controller.webhook(
        {
          headers: {
            'x-request-id': 'req-2',
            'x-signature': 'ts=1712345678,v1=deadbeef',
          },
        } as never,
        { type: 'payment', data: { id: 'pay-2' } },
        {},
      ),
    ).rejects.toThrow('Invalid Mercado Pago webhook signature');

    expect(billingServiceMock.handleWebhookNotification).not.toHaveBeenCalled();
  });

  it('ignores non-payment event without requiring signature validation', async () => {
    billingServiceMock.handleWebhookNotification.mockResolvedValue({
      received: true,
      credited: false,
    });

    const result = await controller.webhook(
      {
        headers: {},
      } as never,
      {
        type: 'merchant_order',
        data: { id: 'ord-1' },
      },
      {},
    );

    expect(billingServiceMock.handleWebhookNotification).toHaveBeenCalledWith({
      type: 'merchant_order',
      data: { id: 'ord-1' },
      requestId: undefined,
    });
    expect(result).toEqual({ received: true, credited: false });
  });
});
