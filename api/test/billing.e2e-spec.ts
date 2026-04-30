import { CanActivate, ExecutionContext, INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { BillingController } from '../src/core/billing/billing.controller';
import { BillingService } from '../src/core/billing/billing.service';
import { AuthGuard } from '../src/core/auth/guard/auth.guard';

class TestAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      path: string;
      headers: { authorization?: string };
      user?: { id: string };
    }>();

    if (request.path === '/billing/webhook') {
      return true;
    }
    if (!request.headers.authorization) {
      return false;
    }

    request.user = { id: 'user-e2e-billing' };
    return true;
  }
}

describe('BillingController (e2e)', () => {
  let app: INestApplication<App>;

  const billingServiceMock = {
    createCheckoutPreference: jest.fn(),
    handleWebhookNotification: jest.fn(),
    validateMercadoPagoWebhookSignature: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    billingServiceMock.validateMercadoPagoWebhookSignature.mockReturnValue(true);

    const moduleBuilder = Test.createTestingModule({
      controllers: [BillingController],
      providers: [
        { provide: BillingService, useValue: billingServiceMock },
      ],
    }).overrideGuard(AuthGuard).useClass(TestAuthGuard);

    const moduleFixture: TestingModule = await moduleBuilder.compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  it('POST /billing/checkout autenticado retorna initPoint', async () => {
    billingServiceMock.createCheckoutPreference.mockResolvedValue({
      initPoint: 'https://mp.test/init',
      preferenceId: 'pref-e2e-1',
    });

    const response = await request(app.getHttpServer())
      .post('/billing/checkout')
      .set('authorization', 'Bearer fake-token')
      .send({ packageId: 'pack_essential' })
      .expect(201);

    expect(response.body).toEqual({
      initPoint: 'https://mp.test/init',
      preferenceId: 'pref-e2e-1',
    });
    expect(billingServiceMock.createCheckoutPreference).toHaveBeenCalledWith(
      'user-e2e-billing',
      'pack_essential',
      undefined,
    );
  });

  it('POST /billing/webhook público responde sem JWT', async () => {
    billingServiceMock.handleWebhookNotification.mockResolvedValue({
      received: true,
      credited: false,
    });

    const response = await request(app.getHttpServer())
      .post('/billing/webhook')
      .set('x-signature', 'ts=1742505638683,v1=test')
      .set('x-request-id', 'req-1')
      .send({ type: 'payment', data: { id: '12345' } })
      .expect(200);

    expect(response.body).toEqual({
      received: true,
      credited: false,
    });
    expect(billingServiceMock.handleWebhookNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'payment',
        data: { id: '12345' },
      }),
    );
  });

  it('POST /billing/webhook aceita type/id via query params', async () => {
    billingServiceMock.handleWebhookNotification.mockResolvedValue({
      received: true,
      credited: false,
    });

    const response = await request(app.getHttpServer())
      .post('/billing/webhook?topic=payment&id=98765')
      .set('x-signature', 'ts=1742505638683,v1=test')
      .set('x-request-id', 'req-2')
      .send({})
      .expect(200);

    expect(response.body).toEqual({
      received: true,
      credited: false,
    });
    expect(billingServiceMock.handleWebhookNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'payment',
        data: { id: '98765' },
      }),
    );
  });

  it('POST /billing/webhook com query-only sem body não quebra', async () => {
    billingServiceMock.handleWebhookNotification.mockResolvedValue({
      received: true,
      credited: false,
    });

    const response = await request(app.getHttpServer())
      .post('/billing/webhook?type=payment&id=123')
      .set('x-signature', 'ts=1742505638683,v1=test')
      .set('x-request-id', 'req-3')
      .expect(200);

    expect(response.body).toEqual({
      received: true,
      credited: false,
    });
    expect(billingServiceMock.handleWebhookNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'payment',
        data: { id: '123' },
      }),
    );
  });

  it('POST /billing/webhook aceita data.id via query params', async () => {
    billingServiceMock.handleWebhookNotification.mockResolvedValue({
      received: true,
      credited: false,
    });

    const response = await request(app.getHttpServer())
      .post('/billing/webhook?type=payment&data.id=456')
      .set('x-signature', 'ts=1742505638683,v1=test')
      .set('x-request-id', 'req-4')
      .expect(200);

    expect(response.body).toEqual({
      received: true,
      credited: false,
    });
    expect(billingServiceMock.handleWebhookNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'payment',
        data: { id: '456' },
      }),
    );
  });

  it('POST /billing/webhook retorna 401 com assinatura inválida', async () => {
    billingServiceMock.validateMercadoPagoWebhookSignature.mockReturnValue(false);

    await request(app.getHttpServer())
      .post('/billing/webhook?type=payment&id=999')
      .set('x-signature', 'ts=1742505638683,v1=bad')
      .set('x-request-id', 'req-invalid')
      .expect(401);

    expect(billingServiceMock.handleWebhookNotification).not.toHaveBeenCalled();
  });
});
