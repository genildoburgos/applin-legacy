import { BillingController } from '../billing.controller';
import { BillingService } from '../billing.service';
import { StripeService } from '../stripe.service';

describe('BillingController', () => {
  const billingServiceMock = {
    createMicroSaasPreference: jest.fn(),
    handleWebhookNotification: jest.fn(),
    getTransactionStatus: jest.fn(),
    validateMercadoPagoWebhookSignature: jest.fn(),
    shouldSkipWebhookSignatureValidation: jest.fn(),
  };

  const stripeServiceMock = {
    createStripeCheckoutSession: jest.fn(),
    handleStripeWebhook: jest.fn(),
  };

  const controller = new BillingController(
    billingServiceMock as unknown as BillingService,
    stripeServiceMock as unknown as StripeService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    billingServiceMock.shouldSkipWebhookSignatureValidation.mockReturnValue(false);
    billingServiceMock.validateMercadoPagoWebhookSignature.mockReturnValue(true);
  });

  it('usa Mercado Pago para billingRegion BR mesmo com uiLanguage en', async () => {
    await controller.publicCheckout({ email: 'foo@bar.com', resumeId: 'resume-1', publicEditToken: 'token-1', billingRegion: 'BR', uiLanguage: 'en' });
    expect(billingServiceMock.createMicroSaasPreference).toHaveBeenCalledWith(
      'foo@bar.com', 'resume-1', 'token-1', undefined, undefined, undefined,
      undefined, undefined, 'en', expect.any(Object), undefined,
    );
    expect(stripeServiceMock.createStripeCheckoutSession).not.toHaveBeenCalled();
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

  it('retorna status da transação pública', async () => {
    billingServiceMock.getTransactionStatus.mockResolvedValue({
      status: 'APPROVED_CREDITED',
      isMicroSaas: true,
      downloadUrl: 'https://storage.example.com/download',
      productStatus: 'READY',
    });

    const result = await controller.publicStatus('pay-123');

    expect(billingServiceMock.getTransactionStatus).toHaveBeenCalledWith('pay-123');
    expect(result.status).toBe('APPROVED_CREDITED');
  });

  it('retorna status do pedido pelo orderId', async () => {
    billingServiceMock.getTransactionStatus.mockResolvedValue({
      status: 'PENDING',
      isMicroSaas: true,
    });

    const result = await controller.publicOrder('ord_abc123');

    expect(billingServiceMock.getTransactionStatus).toHaveBeenCalledWith('ord_abc123');
    expect(result.status).toBe('PENDING');
  });
});
