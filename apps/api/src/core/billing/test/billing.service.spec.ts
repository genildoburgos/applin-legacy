import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  GetCommand,
  PutCommand,
  QueryCommand,
  TransactWriteCommand,
} from '@aws-sdk/lib-dynamodb';
import { InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as crypto from 'crypto';
import { BillingService } from '../billing.service';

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

  beforeEach(async () => {
    jest.clearAllMocks();
    dynamoClientMock.send.mockImplementation((command) => {
      if (command instanceof GetCommand) {
        return Promise.resolve({ Item: { id: 'user-1', creditsExpiry: '2026-04-01T00:00:00.000Z' } });
      }
      return Promise.resolve({});
    });
    process.env.MERCADO_PAGO_ACCESS_TOKEN = 'test-token';
    process.env.TABLE_TRANSACTIONS = 'Transactions';
    process.env.TABLE_TRANSACTIONS_USER_CREATED_AT_INDEX = 'UserIdCreatedAtIndex';
    process.env.FRONTEND_URL = 'http://localhost:3001';
    process.env.BILLING_WEBHOOK_SECRET = 'test-webhook-secret';
    process.env.NODE_ENV = 'test';
    delete process.env.BILLING_WEBHOOK_SKIP_SIGNATURE;
    delete process.env.BILLING_AUTO_RETURN;
    delete process.env.MERCADO_PAGO_TEST_PAYER_EMAIL;
    process.env.BILLING_PACKAGES_JSON = JSON.stringify({
      pack_popular: {
        title: 'Mais Escolhido (3 Currículos Adaptados)',
        credits: 3,
        price: 19.9,
      },
      pack_elite: {
        title: 'Melhor para Candidaturas (5 Currículos Adaptados)',
        credits: 5,
        price: 29.9,
      },
    });
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BillingService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClientMock },
      ],
    }).compile();

    service = module.get<BillingService>(BillingService);
  });

  it('cria checkout preference com pacote válido', async () => {
    preferenceCreateMock.mockResolvedValue({
      id: 'pref-123',
      init_point: 'https://mp.test/checkout',
      sandbox_init_point: 'https://sandbox.mp.test/checkout',
    });

    const result = await service.createCheckoutPreference('user-1', 'pack_popular');

    expect(preferenceCreateMock).toHaveBeenCalledWith({
      body: expect.objectContaining({
        external_reference: 'user-1',
        auto_return: undefined,
        back_urls: {
          success: 'http://localhost:3001/app?payment_status=success',
          failure: 'http://localhost:3001/app?payment_status=failure',
          pending: 'http://localhost:3001/app?payment_status=pending',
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

  it('trace gera log estruturado com payload minimo e contexto', () => {
    const loggerSpy = jest
      .spyOn(Logger.prototype, 'log')
      .mockImplementation(() => undefined);

    (service as any).trace('BILLING_TRACE_TEST', {
      requestId: 'req-trace-1',
      userId: 'user-trace-1',
      paymentId: 'pay-trace-1',
      resumeId: 'resume-trace-1',
      extra: 'value',
    });

    expect(loggerSpy).toHaveBeenCalledTimes(1);
    const logMessage = loggerSpy.mock.calls[0][0];
    expect(typeof logMessage).toBe('string');

    const parsed = JSON.parse(logMessage as string) as Record<string, unknown>;
    expect(parsed).toMatchObject({
      event: 'BILLING_TRACE_TEST',
      requestId: 'req-trace-1',
      userId: 'user-trace-1',
      paymentId: 'pay-trace-1',
      resumeId: 'resume-trace-1',
      extra: 'value',
    });
    expect(typeof parsed.timestamp).toBe('string');
    expect(Number.isNaN(Date.parse(String(parsed.timestamp)))).toBe(false);

    loggerSpy.mockRestore();
  });

  it('envia payer.email quando MERCADO_PAGO_TEST_PAYER_EMAIL está definido', async () => {
    process.env.MERCADO_PAGO_TEST_PAYER_EMAIL = 'comprador.teste@example.com';
    preferenceCreateMock.mockResolvedValue({
      id: 'pref-test-payer',
      init_point: 'https://mp.test/checkout-test-payer',
    });

    await service.createCheckoutPreference('user-1', 'pack_popular');

    expect(preferenceCreateMock).toHaveBeenCalledWith({
      body: expect.objectContaining({
        payer: {
          email: 'comprador.teste@example.com',
        },
      }),
    });
  });

  it('pack_elite envia 5 créditos e preço 29.9 na preference', async () => {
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
          success: 'http://localhost:3001/app?payment_status=success',
          failure: 'http://localhost:3001/app?payment_status=failure',
          pending: 'http://localhost:3001/app?payment_status=pending',
        },
        notification_url: undefined,
        metadata: { packageId: 'pack_elite', credits: 5 },
        items: [
          {
            id: 'pack_elite',
            title: 'Melhor para Candidaturas (5 Currículos Adaptados)',
            unit_price: 29.9,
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
          'https://api.applin.com.br/billing/webhook',
      }),
    });

    delete process.env.API_URL;
  });

  it('rejeita packageId inválido no checkout', async () => {
    await expect(
      service.createCheckoutPreference('user-1', 'invalid_pkg'),
    ).rejects.toThrow('packageId inválido');
  });

  it('usa returnUrl interno como destino de sucesso', async () => {
    preferenceCreateMock.mockResolvedValue({
      id: 'pref-return-url',
      init_point: 'https://mp.test/checkout-return-url',
    });

    await service.createCheckoutPreference('user-1', 'pack_popular', '/app?state=PAYWALL');

    expect(preferenceCreateMock).toHaveBeenCalledWith({
      body: expect.objectContaining({
        back_urls: {
          success: 'http://localhost:3001/app?state=PAYWALL&payment_status=success',
          failure: 'http://localhost:3001/app?state=PAYWALL&payment_status=failure',
          pending: 'http://localhost:3001/app?state=PAYWALL&payment_status=pending',
        },
      }),
    });
  });

  it('ignora returnUrl absoluto e usa fallback seguro', async () => {
    preferenceCreateMock.mockResolvedValue({
      id: 'pref-return-url-fallback',
      init_point: 'https://mp.test/checkout-return-url-fallback',
    });

    await service.createCheckoutPreference('user-1', 'pack_popular', 'https://evil.com/phish');

    expect(preferenceCreateMock).toHaveBeenCalledWith({
      body: expect.objectContaining({
        back_urls: {
          success: 'http://localhost:3001/app?payment_status=success',
          failure: 'http://localhost:3001/app?payment_status=failure',
          pending: 'http://localhost:3001/app?payment_status=pending',
        },
      }),
    });
  });

  it('mantém auto_return aprovado fora de localhost', async () => {
    process.env.FRONTEND_URL = 'https://app.applin.com.br';
    preferenceCreateMock.mockResolvedValue({
      id: 'pref-prod-auto-return',
      init_point: 'https://mp.test/checkout-prod',
    });

    await service.createCheckoutPreference('user-1', 'pack_popular', '/app');

    expect(preferenceCreateMock).toHaveBeenCalledWith({
      body: expect.objectContaining({
        back_urls: {
          success: 'https://app.applin.com.br/app?payment_status=success',
          failure: 'https://app.applin.com.br/app?payment_status=failure',
          pending: 'https://app.applin.com.br/app?payment_status=pending',
        },
      }),
    });
  });

  it('permite forçar auto_return aprovado por env', async () => {
    process.env.BILLING_AUTO_RETURN = 'approved';
    preferenceCreateMock.mockResolvedValue({
      id: 'pref-force-auto-return',
      init_point: 'https://mp.test/checkout-force',
    });

    await service.createCheckoutPreference('user-1', 'pack_popular');

    expect(preferenceCreateMock).toHaveBeenCalledWith({
      body: expect.objectContaining({
        auto_return: 'approved',
      }),
    });
    delete process.env.BILLING_AUTO_RETURN;
  });

  it('permite ignorar validação de assinatura em ambiente não produção por env', () => {
    process.env.NODE_ENV = 'development';
    process.env.BILLING_WEBHOOK_SKIP_SIGNATURE = 'true';

    expect(service.shouldSkipWebhookSignatureValidation()).toBe(true);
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
    const result = await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-1' },
      requestId: 'req-1',
    });

    expect(result).toEqual({ received: true, credited: true });
    expect(
      dynamoClientMock.send.mock.calls[0][0] instanceof GetCommand,
    ).toBeTruthy();
    expect(
      dynamoClientMock.send.mock.calls[1][0] instanceof PutCommand,
    ).toBeTruthy();
    expect(
      dynamoClientMock.send.mock.calls[2][0] instanceof TransactWriteCommand,
    ).toBeTruthy();
  });

  it('webhook duplicado não credita novamente', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-dup',
      status: 'approved',
      external_reference: 'user-1',
      metadata: { credits: 10 },
    });
    dynamoClientMock.send
      .mockResolvedValueOnce({ Item: { id: 'user-1' } })
      .mockRejectedValueOnce(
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

  it('lança erro 404 para forçar retry do MP quando payment não existe', async () => {
    const setTimeoutSpy = jest.spyOn(global, 'setTimeout').mockImplementation((cb) => {
      if (typeof cb === 'function') {
        cb();
      }
      return {} as any;
    });
    
    paymentGetMock.mockRejectedValue(
      new Error('Payment not found {"status":404,"error":"not_found"}'),
    );

    await expect(
      service.handleWebhookNotification({
        type: 'payment',
        data: { id: '123456' },
        requestId: 'req-sim-1',
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    setTimeoutSpy.mockRestore();
  });

  it('lança erro 500 quando falha ao aplicar créditos no banco', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-credit-fail',
      status: 'approved',
      external_reference: 'user-1',
      metadata: { credits: 3, packageId: 'pack_popular' },
    });
    dynamoClientMock.send
      .mockResolvedValueOnce({
        Item: { id: 'user-1', creditsExpiry: '2026-04-01T00:00:00.000Z' },
      })
      .mockResolvedValueOnce({})
      .mockRejectedValueOnce(new Error('dynamo unavailable'))
      .mockResolvedValueOnce({});

    await expect(
      service.handleWebhookNotification({
        type: 'payment',
        data: { id: 'pay-credit-fail' },
        requestId: 'req-credit-fail',
      }),
    ).rejects.toBeInstanceOf(InternalServerErrorException);

    expect(dynamoClientMock.send).toHaveBeenCalledTimes(4);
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

    const result = await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-item-fallback' },
      requestId: 'req-fallback-1',
    });

    expect(result).toEqual({ received: true, credited: true });
    expect(
      dynamoClientMock.send.mock.calls[2][0] instanceof TransactWriteCommand,
    ).toBeTruthy();
  });

  it('atualiza credits e renova creditsExpiry durante crédito aprovado', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-elite-upgrade',
      status: 'approved',
      external_reference: 'user-1',
      metadata: { packageId: 'pack_elite', credits: 5 },
    });
    const result = await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-elite-upgrade' },
      requestId: 'req-elite-upgrade',
    });

    expect(result).toEqual({ received: true, credited: true });
    const command = dynamoClientMock.send.mock.calls[2][0] as TransactWriteCommand;
    expect(
      command.input.TransactItems?.[0]?.Update?.UpdateExpression,
    ).toContain('creditsExpiry = :creditsExpiry');
    expect(command.input.TransactItems?.[0]?.Update?.UpdateExpression).not.toContain(
      'accountPlan',
    );
    const values =
      command.input.TransactItems?.[0]?.Update?.ExpressionAttributeValues ?? {};
    expect(values).toMatchObject({
      ':zero': 0,
      ':credits': 5,
    });
    expect(typeof values[':creditsExpiry']).toBe('string');
  });

  it('persiste packageId e packageTitle na transação de webhook', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-meta',
      status: 'approved',
      external_reference: 'user-1',
      metadata: { packageId: 'pack_popular', credits: 3 },
    });

    await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-meta' },
    });

    const putCommand = dynamoClientMock.send.mock.calls[1][0] as PutCommand;
    expect(putCommand.input.Item).toEqual(
      expect.objectContaining({
        packageId: 'pack_popular',
        packageTitle: 'Mais Escolhido (3 Currículos Adaptados)',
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
          credits: 5,
          packageId: 'pack_elite',
          packageTitle: 'Melhor para Candidaturas (5 Currículos Adaptados)',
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

  it('valida assinatura do webhook Mercado Pago com x-signature', async () => {
    const secret = process.env.BILLING_WEBHOOK_SECRET as string;
    const xRequestId = 'req-123';
    const dataId = 'PAY-123';
    const ts = '1742505638683';
    const manifest = `id:${dataId.toLowerCase()};request-id:${xRequestId};ts:${ts};`;
    const v1 = crypto
      .createHmac('sha256', secret)
      .update(manifest)
      .digest('hex');

    const isValid = service.validateMercadoPagoWebhookSignature({
      xSignature: `ts=${ts},v1=${v1}`,
      xRequestId,
      dataId,
    });

    expect(isValid).toBe(true);
  });

  it('rejeita assinatura inválida do webhook Mercado Pago', async () => {
    const isValid = service.validateMercadoPagoWebhookSignature({
      xSignature: 'ts=1742505638683,v1=abcdef',
      xRequestId: 'req-123',
      dataId: 'pay-123',
    });

    expect(isValid).toBe(false);
  });
});
