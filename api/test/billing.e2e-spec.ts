import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { BillingController } from '../src/core/billing/billing.controller';
import { BillingService } from '../src/core/billing/billing.service';

describe('BillingController (e2e)', () => {
  let app: INestApplication<App>;

  const billingServiceMock = {
    createMicroSaasPreference: jest.fn(),
    handleWebhookNotification: jest.fn(),
    enqueueWebhookNotification: jest.fn().mockResolvedValue(undefined),
    validateMercadoPagoWebhookSignature: jest.fn(),
    shouldSkipWebhookSignatureValidation: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    billingServiceMock.validateMercadoPagoWebhookSignature.mockReturnValue(true);
    billingServiceMock.shouldSkipWebhookSignatureValidation.mockReturnValue(false);

    const moduleBuilder = Test.createTestingModule({
      controllers: [BillingController],
      providers: [
        { provide: BillingService, useValue: billingServiceMock },
      ],
    });

    const moduleFixture: TestingModule = await moduleBuilder.compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    if (app) {
      await app.close();
    }
  });

  it('POST /billing/public-checkout returns initPoint', async () => {
    billingServiceMock.createMicroSaasPreference.mockResolvedValue({
      initPoint: 'https://mp.test/init',
      preferenceId: 'pref-e2e-1',
    });

    const response = await request(app.getHttpServer())
      .post('/billing/public-checkout')
      .send({
        email: 'user-e2e-billing@example.com',
        resumeId: 'resume-e2e-1',
      })
      .expect(201);

    expect(response.body).toEqual({
      initPoint: 'https://mp.test/init',
      preferenceId: 'pref-e2e-1',
    });
    expect(billingServiceMock.createMicroSaasPreference).toHaveBeenCalledWith({
      email: 'user-e2e-billing@example.com',
      resumeId: 'resume-e2e-1',
      returnUrl: undefined,
      utmSource: undefined,
      utmMedium: undefined,
      utmCampaign: undefined,
      couponCode: undefined,
      uiLanguage: undefined,
      attribution: {
        firstTouch: undefined,
        lastTouch: undefined,
        landingPage: undefined,
        referrer: undefined,
      },
      offerId: undefined,
      planId: undefined,
    });
  });

  it('POST /billing/webhook public responds without JWT', async () => {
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
    expect(billingServiceMock.enqueueWebhookNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'payment',
        data: { id: '12345' },
      }),
    );
  });

  it('POST /billing/webhook accepts type/id via query params', async () => {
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
    expect(billingServiceMock.enqueueWebhookNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'payment',
        data: { id: '98765' },
      }),
    );
  });

  it('POST /billing/webhook with query-only and no body works', async () => {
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
    expect(billingServiceMock.enqueueWebhookNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'payment',
        data: { id: '123' },
      }),
    );
  });

  it('POST /billing/webhook accepts data.id via query params', async () => {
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
    expect(billingServiceMock.enqueueWebhookNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'payment',
        data: { id: '456' },
      }),
    );
  });

  it('POST /billing/webhook returns 401 with invalid signature', async () => {
    billingServiceMock.validateMercadoPagoWebhookSignature.mockReturnValue(false);

    await request(app.getHttpServer())
      .post('/billing/webhook?type=payment&id=999')
      .set('x-signature', 'ts=1742505638683,v1=bad')
      .set('x-request-id', 'req-invalid')
      .expect(401);

    expect(billingServiceMock.handleWebhookNotification).not.toHaveBeenCalled();
  });
});
