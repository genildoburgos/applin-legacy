import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { Test, TestingModule } from '@nestjs/testing';
import { BillingService } from '../billing.service';
import { UsersService } from '../../users/users.service';

const preferenceCreateMock = jest.fn();
const paymentGetMock = jest.fn();

jest.mock('mercadopago', () => ({
  MercadoPagoConfig: jest.fn().mockImplementation(() => ({})),
  Preference: jest.fn().mockImplementation(() => ({
    create: preferenceCreateMock,
  })),
  Payment: jest.fn().mockImplementation(() => ({
    get: paymentGetMock,
  })),
}));

describe('BillingService', () => {
  let service: BillingService;

  const dynamoClientMock = {
    send: jest.fn(),
  };

  const usersServiceMock = {
    addCredits: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    process.env.MERCADO_PAGO_ACCESS_TOKEN = 'test-token';
    process.env.TABLE_TRANSACTIONS = 'Transactions';
    process.env.FRONTEND_URL = 'http://localhost:3001';
    process.env.BILLING_PACKAGES_JSON = JSON.stringify({
      pack_essential: {
        title: '1 Currículo Otimizado',
        credits: 1,
        price: 14.9,
      },
      pack_pro: {
        title: '3 Currículos Otimizados',
        credits: 3,
        price: 29.9,
      },
      pack_expert: {
        title: '10 Currículos Otimizados',
        credits: 10,
        price: 69.9,
      },
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BillingService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClientMock },
        { provide: UsersService, useValue: usersServiceMock },
      ],
    }).compile();

    service = module.get<BillingService>(BillingService);
  });

  it('cria checkout preference com pacote válido', async () => {
    preferenceCreateMock.mockResolvedValue({
      id: 'pref-123',
      init_point: 'https://mp.test/checkout',
    });

    const result = await service.createCheckoutPreference('user-1', 'pack_pro');

    expect(preferenceCreateMock).toHaveBeenCalledWith({
      body: expect.objectContaining({
        external_reference: 'user-1',
        auto_return: undefined,
        back_urls: {
          success: 'http://localhost:3001/planos/sucesso',
          failure: 'http://localhost:3001/planos/falha',
          pending: 'http://localhost:3001/planos/pendente',
        },
        notification_url: undefined,
        metadata: { packageId: 'pack_pro', credits: 3 },
      }),
    });
    expect(result).toEqual({
      initPoint: 'https://mp.test/checkout',
      preferenceId: 'pref-123',
    });
  });

  it('pack_essential envia 1 crédito e preço 14,90 na preference', async () => {
    preferenceCreateMock.mockResolvedValue({
      id: 'pref-single',
      init_point: 'https://mp.test/checkout-single',
    });

    await service.createCheckoutPreference('user-1', 'pack_essential');

    expect(preferenceCreateMock).toHaveBeenCalledWith({
      body: expect.objectContaining({
        external_reference: 'user-1',
        auto_return: undefined,
        back_urls: {
          success: 'http://localhost:3001/planos/sucesso',
          failure: 'http://localhost:3001/planos/falha',
          pending: 'http://localhost:3001/planos/pendente',
        },
        notification_url: undefined,
        metadata: { packageId: 'pack_essential', credits: 1 },
        items: [
          {
            id: 'pack_essential',
            title: '1 Currículo Otimizado',
            unit_price: 14.9,
            quantity: 1,
          },
        ],
      }),
    });
  });

  it('rejeita packageId inválido no checkout', async () => {
    await expect(
      service.createCheckoutPreference('user-1', 'invalid_pkg'),
    ).rejects.toThrow('packageId inválido');
  });

  it('webhook ignora evento que não é payment', async () => {
    const result = await service.handleWebhookNotification({
      type: 'merchant_order',
      data: { id: '123' },
    });

    expect(result).toEqual({ received: true, credited: false });
    expect(paymentGetMock).not.toHaveBeenCalled();
  });

  it('webhook approved credita usuário uma vez', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-1',
      status: 'approved',
      external_reference: 'user-1',
      metadata: { credits: 3 },
    });
    dynamoClientMock.send
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ Attributes: { status: 'APPROVED_CREDITED' } });
    usersServiceMock.addCredits.mockResolvedValue(5);

    const result = await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-1' },
      requestId: 'req-1',
    });

    expect(result).toEqual({ received: true, credited: true });
    expect(usersServiceMock.addCredits).toHaveBeenCalledWith('user-1', 3, {
      requestId: 'req-1',
      paymentId: 'pay-1',
      reason: 'mercado_pago_approved_payment',
    });
    expect(
      dynamoClientMock.send.mock.calls[0][0] instanceof PutCommand,
    ).toBeTruthy();
    expect(
      dynamoClientMock.send.mock.calls[1][0] instanceof UpdateCommand,
    ).toBeTruthy();
  });

  it('webhook duplicado não credita novamente', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-dup',
      status: 'approved',
      external_reference: 'user-1',
      metadata: { credits: 10 },
    });
    dynamoClientMock.send.mockRejectedValueOnce(
      new ConditionalCheckFailedException({
        $metadata: {},
        message: 'duplicate',
      }),
    );

    const result = await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-dup' },
    });

    expect(result).toEqual({
      received: true,
      credited: false,
      duplicate: true,
    });
    expect(usersServiceMock.addCredits).not.toHaveBeenCalled();
  });

  it('webhook aprovado credita com fallback de additional_info.items[0].id', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-item-fallback',
      status: 'approved',
      external_reference: 'user-1',
      additional_info: {
        items: [{ id: 'pack_expert' }],
      },
    });
    dynamoClientMock.send
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ Attributes: { status: 'APPROVED_CREDITED' } });
    usersServiceMock.addCredits.mockResolvedValue(20);

    const result = await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-item-fallback' },
      requestId: 'req-fallback-1',
    });

    expect(result).toEqual({ received: true, credited: true });
    expect(usersServiceMock.addCredits).toHaveBeenCalledWith('user-1', 10, {
      requestId: 'req-fallback-1',
      paymentId: 'pay-item-fallback',
      reason: 'mercado_pago_approved_payment',
    });
  });
});
