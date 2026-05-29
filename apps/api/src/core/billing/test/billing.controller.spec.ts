import { BillingController } from '../billing.controller';
import { BillingService } from '../billing.service';

describe('BillingController', () => {
  const billingServiceMock = {
    createCheckoutPreference: jest.fn(),
    createMicroSaasPreference: jest.fn(),
    handleWebhookNotification: jest.fn(),
    getHistory: jest.fn(),
    validateMercadoPagoWebhookSignature: jest.fn(),
    shouldSkipWebhookSignatureValidation: jest.fn(),
  };

  const controller = new BillingController(
    billingServiceMock as unknown as BillingService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    billingServiceMock.shouldSkipWebhookSignatureValidation.mockReturnValue(false);
    billingServiceMock.validateMercadoPagoWebhookSignature.mockReturnValue(true);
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

  it('encaminha returnUrl no checkout quando informado', async () => {
    billingServiceMock.createCheckoutPreference.mockResolvedValue({
      initPoint: 'https://mp.test/init',
      preferenceId: 'pref-1',
    });

    await controller.checkout(
      { user: { id: 'user-1' } } as never,
      { packageId: 'pack_popular', returnUrl: '/app?state=PAYWALL' },
    );

    expect(billingServiceMock.createCheckoutPreference).toHaveBeenCalledWith(
      'user-1',
      'pack_popular',
      '/app?state=PAYWALL',
    );
  });

  it('processa webhook de payment com assinatura válida', async () => {
    billingServiceMock.handleWebhookNotification.mockResolvedValue({
      received: true,
      credited: true,
    });

    const paymentId = 'pay-1';
    const requestId = 'req-1';
    const result = await controller.webhook(
      {
        headers: {
          'x-request-id': requestId,
        },
      } as never,
      {
        type: 'payment',
        data: { id: paymentId },
      },
      {},
      'ts=1742505638683,v1=test-signature',
      requestId,
      paymentId,
    );

    expect(billingServiceMock.validateMercadoPagoWebhookSignature).toHaveBeenCalledWith({
      xSignature: 'ts=1742505638683,v1=test-signature',
      xRequestId: requestId,
      dataId: paymentId,
    });
    expect(billingServiceMock.handleWebhookNotification).toHaveBeenCalledWith({
      type: 'payment',
      data: { id: paymentId },
      requestId,
    });
    expect(result).toEqual({ received: true, credited: true });
  });

  it('ignora evento sem payment com assinatura válida', async () => {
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
      'ts=1742505638683,v1=test-signature',
      'req-merchant',
      'ord-1',
    );

    expect(billingServiceMock.validateMercadoPagoWebhookSignature).not.toHaveBeenCalled();
    expect(billingServiceMock.handleWebhookNotification).toHaveBeenCalledWith({
      type: 'merchant_order',
      data: { id: 'ord-1' },
      requestId: 'req-merchant',
    });
    expect(result).toEqual({ received: true, credited: false });
  });

  it('rejeita webhook com assinatura inválida', async () => {
    billingServiceMock.validateMercadoPagoWebhookSignature.mockReturnValue(false);

    await expect(
      controller.webhook(
        {
          headers: {},
        } as never,
        {
          type: 'payment',
          data: { id: 'pay-no-secret' },
        },
        {},
        undefined,
        undefined,
        undefined,
      ),
    ).rejects.toThrow('Invalid Mercado Pago webhook signature');
    expect(billingServiceMock.handleWebhookNotification).not.toHaveBeenCalled();
  });

  it('processa webhook sem validar assinatura quando skip está ativo', async () => {
    billingServiceMock.shouldSkipWebhookSignatureValidation.mockReturnValue(true);
    billingServiceMock.handleWebhookNotification.mockResolvedValue({
      received: true,
      credited: false,
    });

    const result = await controller.webhook(
      { headers: {} } as never,
      { type: 'payment', data: { id: 'pay-skip' } },
      {},
      undefined,
      undefined,
      'pay-skip',
    );

    expect(billingServiceMock.validateMercadoPagoWebhookSignature).not.toHaveBeenCalled();
    expect(result).toEqual({ received: true, credited: false });
  });
});
