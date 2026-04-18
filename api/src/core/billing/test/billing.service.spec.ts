import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { PutCommand, QueryCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { InternalServerErrorException } from '@nestjs/common';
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
    findOneById: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    process.env.MERCADO_PAGO_ACCESS_TOKEN = 'test-token';
    process.env.TABLE_TRANSACTIONS = 'Transactions';
    process.env.TABLE_TRANSACTIONS_USER_CREATED_AT_INDEX = 'UserIdCreatedAtIndex';
    process.env.FRONTEND_URL = 'http://localhost:3001';
    process.env.BILLING_WEBHOOK_SECRET = 'test-webhook-secret';
    process.env.BILLING_PACKAGES_JSON = JSON.stringify({
      pack_popular: {
        title: '3 Currículos Otimizados',
        credits: 3,
        price: 19,
      },
      pack_elite: {
        title: '10 Currículos Otimizados Premium',
        credits: 10,
        price: 79,
      },
    });
    usersServiceMock.findOneById.mockResolvedValue({
      id: 'user-1',
      accountPlan: 'FREE',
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

    const result = await service.createCheckoutPreference('user-1', 'pack_popular');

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
        metadata: { packageId: 'pack_popular', credits: 3 },
      }),
    });
    expect(result).toEqual({
      initPoint: 'https://mp.test/checkout',
      preferenceId: 'pref-123',
    });
  });

  it('pack_elite envia 10 créditos e preço 79 na preference', async () => {
    preferenceCreateMock.mockResolvedValue({
      id: 'pref-single',
      init_point: 'https://mp.test/checkout-single',
    });

    await service.createCheckoutPreference('user-1', 'pack_elite');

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
        metadata: { packageId: 'pack_elite', credits: 10 },
        items: [
          {
            id: 'pack_elite',
            title: '10 Currículos Otimizados Premium',
            unit_price: 79,
            quantity: 1,
          },
        ],
      }),
    });
  });

  it('usa notification_url base quando API_URL está configurada', async () => {
    process.env.API_URL = 'https://api.applin.com.br';
    preferenceCreateMock.mockResolvedValue({
      id: 'pref-with-webhook-url',
      init_point: 'https://mp.test/checkout-webhook-url',
    });

    await service.createCheckoutPreference('user-1', 'pack_popular');

    expect(preferenceCreateMock).toHaveBeenCalledWith({
      body: expect.objectContaining({
        notification_url:
          'https://api.applin.com.br/billing/webhook?secret=test-webhook-secret',
      }),
    });

    delete process.env.API_URL;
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
    const result = await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-1' },
      requestId: 'req-1',
    });

    expect(result).toEqual({ received: true, credited: true });
    expect(
      dynamoClientMock.send.mock.calls[0][0] instanceof PutCommand,
    ).toBeTruthy();
    expect(
      dynamoClientMock.send.mock.calls[1][0] instanceof TransactWriteCommand,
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
  });

  it('lança erro 500 quando falha ao buscar payment no Mercado Pago', async () => {
    paymentGetMock.mockRejectedValueOnce(new Error('mp timeout'));

    await expect(
      service.handleWebhookNotification({
        type: 'payment',
        data: { id: 'pay-fetch-fail' },
        requestId: 'req-fetch-fail',
      }),
    ).rejects.toBeInstanceOf(InternalServerErrorException);
  });

  it('lança erro 500 quando falha ao aplicar créditos no banco', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-credit-fail',
      status: 'approved',
      external_reference: 'user-1',
      metadata: { credits: 3, packageId: 'pack_popular' },
    });
    dynamoClientMock.send
      .mockResolvedValueOnce({})
      .mockRejectedValueOnce(new Error('dynamo unavailable'))
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({});

    await expect(
      service.handleWebhookNotification({
        type: 'payment',
        data: { id: 'pay-credit-fail' },
        requestId: 'req-credit-fail',
      }),
    ).rejects.toBeInstanceOf(InternalServerErrorException);

    expect(dynamoClientMock.send).toHaveBeenCalledTimes(3);
  });

  it('webhook aprovado credita com fallback de additional_info.items[0].id', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-item-fallback',
      status: 'approved',
      external_reference: 'user-1',
      additional_info: {
        items: [{ id: 'pack_popular' }],
      },
    });
    dynamoClientMock.send
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ Attributes: { status: 'APPROVED_CREDITED' } });

    const result = await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-item-fallback' },
      requestId: 'req-fallback-1',
    });

    expect(result).toEqual({ received: true, credited: true });
    expect(
      dynamoClientMock.send.mock.calls[1][0] instanceof TransactWriteCommand,
    ).toBeTruthy();
    const command = dynamoClientMock.send.mock.calls[1][0] as TransactWriteCommand;
    expect(
      command.input.TransactItems?.[0]?.Update?.ExpressionAttributeValues?.[':newPlan'],
    ).toBe('CLASSIC');
  });

  it('promove para ELITE quando payment packageId é pack_elite', async () => {
    usersServiceMock.findOneById.mockResolvedValueOnce({
      id: 'user-1',
      accountPlan: 'CLASSIC',
    });
    paymentGetMock.mockResolvedValue({
      id: 'pay-elite-upgrade',
      status: 'approved',
      external_reference: 'user-1',
      metadata: { packageId: 'pack_elite', credits: 10 },
    });
    dynamoClientMock.send
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ Attributes: { status: 'APPROVED_CREDITED' } });

    const result = await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-elite-upgrade' },
      requestId: 'req-elite-upgrade',
    });

    expect(result).toEqual({ received: true, credited: true });
    const command = dynamoClientMock.send.mock.calls[1][0] as TransactWriteCommand;
    expect(
      command.input.TransactItems?.[0]?.Update?.ExpressionAttributeValues?.[':newPlan'],
    ).toBe('ELITE');
  });

  it('persiste packageId e packageTitle na transação de webhook', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-meta',
      status: 'approved',
      external_reference: 'user-1',
      metadata: { packageId: 'pack_popular', credits: 3 },
    });
    dynamoClientMock.send
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ Attributes: { status: 'APPROVED_CREDITED' } });

    await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-meta' },
    });

    const putCommand = dynamoClientMock.send.mock.calls[0][0] as PutCommand;
    expect(putCommand.input.Item).toEqual(
      expect.objectContaining({
        packageId: 'pack_popular',
        packageTitle: '3 Currículos Otimizados',
      }),
    );
  });

  it('retorna histórico de billing do usuário ordenado por createdAt desc', async () => {
    dynamoClientMock.send.mockReset();

    const cursor = Buffer.from(
      JSON.stringify({
        paymentId: 'pay-0',
        userId: 'user-1',
        createdAt: 30,
      }),
      'utf8',
    ).toString('base64url');

    dynamoClientMock.send.mockResolvedValueOnce({
      Items: [
        {
          paymentId: 'pay-2',
          provider: 'mercado_pago',
          userId: 'user-1',
          credits: 10,
          packageId: 'pack_elite',
          packageTitle: '10 Currículos Otimizados Premium',
          status: 'APPROVED_CREDITED',
          createdAt: 20,
          updatedAt: 21,
        },
      ],
      LastEvaluatedKey: {
        paymentId: 'pay-2',
        userId: 'user-1',
        createdAt: 20,
      },
    });

    const result = await service.getHistory('user-1', { limit: 1, cursor });

    expect(dynamoClientMock.send.mock.calls[0][0]).toBeInstanceOf(QueryCommand);
    const queryCommand = dynamoClientMock.send.mock.calls[0][0] as QueryCommand;
    expect(queryCommand.input.KeyConditionExpression).toBe('userId = :userId');
    expect(queryCommand.input.IndexName).toBe('UserIdCreatedAtIndex');
    expect(queryCommand.input.ScanIndexForward).toBe(false);
    expect(queryCommand.input.ExpressionAttributeValues).toEqual({
      ':userId': 'user-1',
    });
    expect(queryCommand.input.ExclusiveStartKey).toEqual({
      paymentId: 'pay-0',
      userId: 'user-1',
      createdAt: 30,
    });
    expect(result.items[0].paymentId).toBe('pay-2');
    expect(result.items).toHaveLength(1);
    expect(result.nextCursor).toBe(
      Buffer.from(
        JSON.stringify({
          paymentId: 'pay-2',
          userId: 'user-1',
          createdAt: 20,
        }),
        'utf8',
      ).toString('base64url'),
    );
  });
});
