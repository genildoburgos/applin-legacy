import { BillingController } from '../billing.controller';
import { BillingService } from '../billing.service';

describe('BillingController', () => {
  const billingServiceMock = {
    createMicroSaasPreference: jest.fn(),
    handleWebhookNotification: jest.fn(),
    enqueueWebhookNotification: jest.fn().mockResolvedValue(undefined),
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

  it('cria checkout no Mercado Pago', async () => {
    await controller.publicCheckout({ email: 'foo@bar.com', resumeId: 'resume-1', uiLanguage: 'en' });
    expect(billingServiceMock.createMicroSaasPreference).toHaveBeenCalledWith({
      email: 'foo@bar.com',
      resumeId: 'resume-1',
      returnUrl: undefined,
      utmSource: undefined,
      utmMedium: undefined,
      utmCampaign: undefined,
      couponCode: undefined,
      uiLanguage: 'en',
      attribution: expect.any(Object),
      offerId: undefined,
      serviceId: undefined,
    });
  });

  it('processa webhook de payment com assinatura válida', async () => {
    const result = await controller.webhook(
      { type: 'payment', data: { id: 'pay-1' } },
      {},
      'ts=1742505638683,v1=test-signature',
      'req-1',
      'pay-1',
    );

    expect(billingServiceMock.validateMercadoPagoWebhookSignature).toHaveBeenCalledWith({
      xSignature: 'ts=1742505638683,v1=test-signature',
      xRequestId: 'req-1',
      dataId: 'pay-1',
    });
    expect(result).toEqual({ received: true, credited: false });
    expect(billingServiceMock.enqueueWebhookNotification).toHaveBeenCalledWith({
      type: 'payment',
      data: { id: 'pay-1' },
      requestId: 'req-1',
    });
  });

  it('ignora eventos que não são payment', async () => {
    const result = await controller.webhook(
      { type: 'merchant_order', data: { id: 'ord-1' } },
      {},
      undefined,
      'req-merchant',
      'ord-1',
    );

    expect(billingServiceMock.validateMercadoPagoWebhookSignature).not.toHaveBeenCalled();
    expect(result).toEqual({ received: true, credited: false });
  });

  it('rejeita webhook com assinatura inválida', async () => {
    billingServiceMock.validateMercadoPagoWebhookSignature.mockReturnValue(false);

    await expect(
      controller.webhook(
        { type: 'payment', data: { id: 'pay-no-secret' } },
        {},
      ),
    ).rejects.toThrow('Invalid Mercado Pago webhook signature');
  });

  it('aceita o formato oficial com type e data.id na query string', async () => {
    const result = await controller.webhook(
      {},
      { type: 'payment', 'data.id': 'pay-query' },
      'ts=1742505638683,v1=test-signature',
      'req-query',
    );

    expect(result).toEqual({ received: true, credited: false });
    expect(billingServiceMock.enqueueWebhookNotification).toHaveBeenCalledWith({
      type: 'payment',
      data: { id: 'pay-query' },
      requestId: 'req-query',
    });
  });

  it('rejeita notificação de payment sem data.id', async () => {
    await expect(
      controller.webhook(
        {},
        { type: 'payment' },
        {},
        undefined,
        undefined,
      ),
    ).rejects.toThrow('missing data.id');
  });
});
