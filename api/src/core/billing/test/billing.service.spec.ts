import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import {
  GetCommand,
  PutCommand,
  UpdateCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';
import {
  BadRequestException,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as crypto from 'crypto';
import { MailService } from '../../../infrastructure/mail/mail.service';
import { PdfRendererService } from '../../../infrastructure/renderer/services/pdf-renderer.service';
import { ResumesService } from '../../resumes/resumes.service';
import { BillingService } from '../billing.service';
import { DocxGeneratorService } from '../../../infrastructure/renderer/services/docx-generator.service';
import { AnalysisService } from '../../resumes/analysis.service';
import { buildOrderCreatedHtml } from '../../../infrastructure/mail/templates/transactional.templates';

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
  const mailServiceMock = {
    sendMicroSaasDeliveryEmail: jest.fn(),
    sendOrderCreatedEmail: jest.fn().mockResolvedValue(undefined),
    sendPaymentConfirmationEmail: jest.fn().mockResolvedValue(undefined),
  };
  const pdfRendererServiceMock = {
    generateFromResume: jest.fn(),
  };
  const resumesServiceMock = {
    assertPublicResumeAccess: jest.fn(),
    getPublicResumeCheckoutContext: jest.fn(),
    getGeneratedPdfDownloadUrl: jest.fn(),
    getGeneratedDocxDownloadUrl: jest.fn(),
    findOne: jest.fn(),
  };
  const docxGeneratorServiceMock = {
    generateFromResume: jest.fn(),
  };
  const analysisServiceMock = {
    getByResumeId: jest.fn(),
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
    process.env.FRONTEND_URL = 'http://localhost:3001';
    process.env.BILLING_WEBHOOK_SECRET = 'test-webhook-secret';
    process.env.NODE_ENV = 'test';
    delete process.env.BILLING_WEBHOOK_SKIP_SIGNATURE;
    delete process.env.BILLING_AUTO_RETURN;
    delete process.env.ADMIN_FREE_COUPON;
    delete process.env.MERCADO_PAGO_TEST_PAYER_EMAIL;
    process.env.BILLING_MICRO_SAAS_PRICE = '19.00';
    process.env.BILLING_RESUME_PDF_PRICE = '9.90';
    resumesServiceMock.getPublicResumeCheckoutContext.mockResolvedValue({
      resumeId: 'resume-1',
      candidateId: 'candidate-1',
      publicUserId: 'anon_foo@bar.com',
      email: 'foo@bar.com',
      templateId: 'linkedin',
    });
    resumesServiceMock.getGeneratedDocxDownloadUrl.mockResolvedValue({
      url: 'https://storage.applin.com.br/download-signed-docx-url',
    });
    analysisServiceMock.getByResumeId.mockResolvedValue({
      alignmentScore: 85,
      strengths: ['Strength 1'],
      attentionPoints: ['Attention 1'],
      improvements: ['Improvement 1'],
      recommendations: ['Recommendation 1'],
    });
    resumesServiceMock.findOne.mockResolvedValue({
      id: 'resume-1',
      jobDescription: 'Vaga de exemplo',
      data: { template_key: 'harvard', name: 'Jane' },
    });
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BillingService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClientMock },
        { provide: MailService, useValue: mailServiceMock },
        { provide: PdfRendererService, useValue: pdfRendererServiceMock },
        { provide: ResumesService, useValue: resumesServiceMock },
        { provide: DocxGeneratorService, useValue: docxGeneratorServiceMock },
        { provide: AnalysisService, useValue: analysisServiceMock },
      ],
    }).compile();

    service = module.get<BillingService>(BillingService);
  });

  it('email ingles usa pagina do pedido no CTA', () => {
    const html = buildOrderCreatedHtml({ to: 'foo@bar.com', orderId: 'ord_1',
      orderPageUrl: 'https://applin.com.br/pedido/ord_1', paymentUrl: 'https://mp.test/stale', lang: 'en' });
    expect(html).toContain('href="https://applin.com.br/pedido/ord_1"');
    expect(html).not.toContain('href="https://mp.test/stale"');
  });

  it('cria preference publica usando email canonico do dono do resume', async () => {
    preferenceCreateMock.mockResolvedValue({
      id: 'pref-public-1',
      init_point: 'https://mp.test/public-checkout',
    });

    const result = await service.createMicroSaasPreference({
      email: 'Foo@Bar.com',
      resumeId: 'resume-1',
      publicEditToken: 'token-1',
      returnUrl: '/canvas',
    });

    expect(resumesServiceMock.getPublicResumeCheckoutContext).toHaveBeenCalledWith(
      'resume-1',
      'token-1',
    );
    expect(preferenceCreateMock).toHaveBeenCalledWith({
      body: expect.objectContaining({
        external_reference: expect.stringMatching(/^ord_/),
        expires: true,
        items: [expect.objectContaining({ unit_price: 19, currency_id: 'BRL' })],
        payer: { email: 'foo@bar.com' },
        metadata: expect.objectContaining({
          email: 'foo@bar.com',
          resumeId: 'resume-1',
          templateId: 'linkedin',
        }),
      }),
    });
    expect(result).toEqual({
      initPoint: 'https://mp.test/public-checkout',
      preferenceId: 'pref-public-1',
      orderId: expect.stringMatching(/^ord_/),
    });
  });

  it('rejeita checkout publico quando email enviado nao bate com dono do resume', async () => {
    await expect(
      service.createMicroSaasPreference({
        email: 'other@bar.com',
        resumeId: 'resume-1',
        publicEditToken: 'token-1',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(preferenceCreateMock).not.toHaveBeenCalled();
  });

  it('persiste snapshot e cria Mercado Pago com a oferta resume_pdf', async () => {
    preferenceCreateMock.mockResolvedValue({ id: 'pref-pdf', init_point: 'https://mp.test/pdf' });
    await service.createMicroSaasPreference({
      email: 'foo@bar.com',
      resumeId: 'resume-1',
      publicEditToken: 'token-1',
      uiLanguage: 'pt',
      offerId: 'resume_pdf',
    });

    expect(preferenceCreateMock).toHaveBeenCalledWith({ body: expect.objectContaining({
      items: [expect.objectContaining({ unit_price: 9.9, currency_id: 'BRL',
        title: 'Currículo Otimizado (PDF)' })],
      metadata: expect.objectContaining({ offerId: 'PDF_ONLY', catalogVersion: 1 }),
    }) });
    const put = dynamoClientMock.send.mock.calls.map(([command]) => command)
      .find((command) => command instanceof PutCommand);
    expect(put?.input.Item).toEqual(expect.objectContaining({
      offerId: 'PDF_ONLY', offerTitle: 'Currículo Otimizado (PDF)', amount: 9.9,
      currency: 'BRL', deliverables: ['PDF'], catalogVersion: 1,
    }));
  });

  it('dispatcher de resume_pdf gera somente PDF', async () => {
    resumesServiceMock.getGeneratedPdfDownloadUrl.mockResolvedValue({ url: 'https://signed/pdf' });
    await service.dispatchOfferDelivery({
      orderId: 'ord_pdf', mpPaymentId: 'pay_pdf', userId: 'anon_foo',
      email: 'foo@bar.com', resumeId: 'resume-1', templateId: 'linkedin', amount: 9.9,
      offerId: 'resume_pdf', deliverables: ['PDF'],
    });
    expect(pdfRendererServiceMock.generateFromResume).toHaveBeenCalled();
    expect(docxGeneratorServiceMock.generateFromResume).not.toHaveBeenCalled();
    expect(analysisServiceMock.getByResumeId).not.toHaveBeenCalled();
    expect(mailServiceMock.sendMicroSaasDeliveryEmail).toHaveBeenCalledWith(
      expect.objectContaining({ resumeDownloadUrl: 'https://signed/pdf', docxDownloadUrl: undefined }),
    );
  });

  it('nao aplica cupom admin fixo quando ADMIN_FREE_COUPON esta ausente', async () => {
    preferenceCreateMock.mockResolvedValue({
      id: 'pref-public-no-admin-coupon',
      init_point: 'https://mp.test/public-checkout',
    });
    const deliverSpy = jest.spyOn(service, 'deliverMicroSaasProduct');

    const result = await service.createMicroSaasPreference({
      email: 'foo@bar.com',
      resumeId: 'resume-1',
      publicEditToken: 'token-1',
      returnUrl: '/canvas',
      couponCode: 'APPLIN_ADMIN_FREE',
    });

    expect(preferenceCreateMock).toHaveBeenCalledWith({
      body: expect.objectContaining({
        items: [
          expect.objectContaining({
            unit_price: 19,
          }),
        ],
      }),
    });
    expect(deliverSpy).not.toHaveBeenCalled();
    expect(result).toEqual({
      initPoint: 'https://mp.test/public-checkout',
      preferenceId: 'pref-public-no-admin-coupon',
      orderId: expect.stringMatching(/^ord_/),
    });

    deliverSpy.mockRestore();
  });

  it('aplica cupom admin quando ADMIN_FREE_COUPON esta configurado corretamente', async () => {
    process.env.ADMIN_FREE_COUPON = 'SECRET_ADMIN_COUPON';
    const deliverSpy = jest
      .spyOn(service, 'deliverMicroSaasProduct')
      .mockResolvedValue({ received: true, credited: true });

    const result = await service.createMicroSaasPreference({
      email: 'foo@bar.com',
      resumeId: 'resume-1',
      publicEditToken: 'token-1',
      returnUrl: '/canvas',
      couponCode: 'secret_admin_coupon',
      uiLanguage: 'pt',
    });

    expect(preferenceCreateMock).not.toHaveBeenCalled();
    expect(deliverSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        orderId: expect.stringMatching(/^ord_/),
        mpPaymentId: expect.stringMatching(/^coupon_ord_/),
        userId: 'anon_foo@bar.com',
        email: 'foo@bar.com',
        resumeId: 'resume-1',
        amount: 0,
        requestId: expect.stringMatching(/^coupon_bypass_ord_/),
        templateId: 'linkedin',
      }),
    );
    expect(result).toEqual({
      initPoint: expect.stringMatching(/^http:\/\/localhost:3001\/pedido\/ord_/),
      preferenceId: 'coupon_bypass',
      orderId: expect.stringMatching(/^ord_/),
    });

    deliverSpy.mockRestore();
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
      email: 'sensitive@example.com',
      publicEditToken: 'sensitive-token',
      paymentUrl: 'https://provider.example/checkout',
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
    expect(parsed).not.toHaveProperty('email');
    expect(parsed).not.toHaveProperty('publicEditToken');
    expect(parsed).not.toHaveProperty('paymentUrl');
    expect(typeof parsed.timestamp).toBe('string');
    expect(Number.isNaN(Date.parse(String(parsed.timestamp)))).toBe(false);

    loggerSpy.mockRestore();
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

  it('webhook approved processa pagamento do micro-saas com sucesso (caso ideal)', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-ms-1',
      status: 'approved',
      external_reference: 'anon_foo@bar.com',
      metadata: {
        isMicroSaas: true,
        resumeId: 'resume-ms-123',
        email: 'foo@bar.com',
      },
      transaction_amount: 19,
      currency_id: 'BRL',
    });

    resumesServiceMock.getGeneratedPdfDownloadUrl.mockResolvedValue({
      url: 'https://storage.applin.com.br/download-signed-pdf-url',
    });

    const result = await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-ms-1' },
      requestId: 'req-ms-1',
    });

    expect(result).toEqual({ received: true, credited: true });
    expect(pdfRendererServiceMock.generateFromResume).toHaveBeenCalledWith(
      'resume-ms-123',
      'anon_foo@bar.com',
      'harvard',
    );
    expect(docxGeneratorServiceMock.generateFromResume).toHaveBeenCalledWith(
      'resume-ms-123',
      'anon_foo@bar.com',
      'harvard',
    );
    expect(mailServiceMock.sendMicroSaasDeliveryEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'foo@bar.com',
      resumeDownloadUrl: 'https://storage.applin.com.br/download-signed-pdf-url',
      docxDownloadUrl: 'https://storage.applin.com.br/download-signed-docx-url',
      jobDescription: 'Vaga de exemplo',
    }));
    expect(dynamoClientMock.send).toHaveBeenCalled();
  });

  it('webhook approved processa pagamento do micro-saas com chaves em caixa baixa e stringificadas', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-ms-2',
      status: 'approved',
      external_reference: 'anon_foo@bar.com',
      metadata: {
        ismicrosaas: 'true',
        resumeid: 'resume-ms-456',
        email: 'foo@bar.com',
      },
      transaction_amount: 19,
      currency_id: 'BRL',
    });

    resumesServiceMock.getGeneratedPdfDownloadUrl.mockResolvedValue({
      url: 'https://storage.applin.com.br/download-signed-pdf-url-2',
    });

    const result = await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-ms-2' },
      requestId: 'req-ms-2',
    });

    expect(result).toEqual({ received: true, credited: true });
    expect(pdfRendererServiceMock.generateFromResume).toHaveBeenCalledWith(
      'resume-ms-456',
      'anon_foo@bar.com',
      'harvard',
    );
    expect(mailServiceMock.sendMicroSaasDeliveryEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'foo@bar.com',
      resumeDownloadUrl: 'https://storage.applin.com.br/download-signed-pdf-url-2',
      docxDownloadUrl: 'https://storage.applin.com.br/download-signed-docx-url',
      jobDescription: 'Vaga de exemplo',
    }));
  });

  it('webhook approved processa pagamento do micro-saas com fallback de item ID', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-ms-3',
      status: 'approved',
      external_reference: 'anon_foo@bar.com',
      metadata: {
        resumeid: 'resume-ms-789',
        email: 'foo@bar.com',
      },
      transaction_amount: 19,
      currency_id: 'BRL',
      additional_info: {
        items: [{ id: 'micro_saas_resume' }],
      },
    });

    resumesServiceMock.getGeneratedPdfDownloadUrl.mockResolvedValue({
      url: 'https://storage.applin.com.br/download-signed-pdf-url-3',
    });

    const result = await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-ms-3' },
      requestId: 'req-ms-3',
    });

    expect(result).toEqual({ received: true, credited: true });
    expect(pdfRendererServiceMock.generateFromResume).toHaveBeenCalledWith(
      'resume-ms-789',
      'anon_foo@bar.com',
      'harvard',
    );
  });

  it('webhook de pedido interno usa template snapshotado na transacao', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-order-1',
      status: 'approved',
      external_reference: 'ord_template_1',
      transaction_amount: 19,
      currency_id: 'BRL',
    });

    dynamoClientMock.send.mockImplementation((command) => {
      if (command instanceof GetCommand) {
        if (command.input.Key?.paymentId === 'ord_template_1') {
          return Promise.resolve({
            Item: {
              paymentId: 'ord_template_1',
              status: 'PENDING',
              userId: 'anon_foo@bar.com',
              isMicroSaas: true,
              email: 'foo@bar.com',
              resumeId: 'resume-order-1',
              amount: 19,
              templateId: 'linkedin',
            },
          });
        }

        return Promise.resolve({});
      }

      return Promise.resolve({});
    });
    resumesServiceMock.getGeneratedPdfDownloadUrl.mockResolvedValue({
      url: 'https://storage.applin.com.br/download-signed-pdf-url-order',
    });
    resumesServiceMock.findOne.mockResolvedValue({
      id: 'resume-order-1',
      jobDescription: 'Vaga order',
      data: { template_key: 'harvard', name: 'Jane' },
    });

    const result = await service.handleWebhookNotification({
      type: 'payment',
      data: { id: 'pay-order-1' },
      requestId: 'req-order-1',
    });

    expect(result).toEqual({ received: true, credited: true });
    expect(mailServiceMock.sendPaymentConfirmationEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'foo@bar.com',
      orderId: 'ord_template_1',
      orderPageUrl: 'http://localhost:3001/pedido/ord_template_1',
      amount: 19,
    }));
    expect(pdfRendererServiceMock.generateFromResume).toHaveBeenCalledWith(
      'resume-order-1',
      'anon_foo@bar.com',
      'linkedin',
    );
    expect(docxGeneratorServiceMock.generateFromResume).toHaveBeenCalledWith(
      'resume-order-1',
      'anon_foo@bar.com',
      'linkedin',
    );
  });

  it('getTransactionStatus retorna links do micro-saas com validade de 7 dias', async () => {
    dynamoClientMock.send.mockImplementation((command) => {
      if (command instanceof GetCommand) {
        if (command.input.Key?.paymentId === 'ord_status_7d') {
          return Promise.resolve({
            Item: {
              paymentId: 'ord_status_7d',
              status: 'APPROVED_CREDITED',
              userId: 'anon_foo@bar.com',
              isMicroSaas: true,
              resumeId: 'resume-7d',
            },
          });
        }

        return Promise.resolve({});
      }

      return Promise.resolve({});
    });

    resumesServiceMock.getGeneratedPdfDownloadUrl.mockResolvedValue({
      url: 'https://storage.applin.com.br/download-signed-pdf-url-status',
    });
    resumesServiceMock.getGeneratedDocxDownloadUrl.mockResolvedValue({
      url: 'https://storage.applin.com.br/download-signed-docx-url-status',
    });

    const result = await service.getTransactionStatus('ord_status_7d');

    expect(result).toEqual(expect.objectContaining({
      status: 'APPROVED_CREDITED',
      isMicroSaas: true,
      downloadUrl: 'https://storage.applin.com.br/download-signed-pdf-url-status',
      docxUrl: 'https://storage.applin.com.br/download-signed-docx-url-status',
      productStatus: 'READY',
      analysis: {
        alignmentScore: 85,
        strengths: ['Strength 1'],
        attentionPoints: ['Attention 1'],
        improvements: ['Improvement 1'],
        recommendations: ['Recommendation 1'],
      },
    }));
    expect(resumesServiceMock.getGeneratedPdfDownloadUrl).toHaveBeenCalledWith(
      'anon_foo@bar.com',
      'resume-7d',
      604800,
      'attachment',
    );
    expect(resumesServiceMock.getGeneratedDocxDownloadUrl).toHaveBeenCalledWith(
      'anon_foo@bar.com',
      'resume-7d',
      604800,
    );
  });

  it('webhook approved do micro-saas lanca erro se faltar metadados email/resumeId', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-ms-err',
      status: 'approved',
      external_reference: 'anon_foo@bar.com',
      transaction_amount: 19,
      currency_id: 'BRL',
      metadata: {
        isMicroSaas: true,
      },
    });

    await expect(
      service.handleWebhookNotification({
        type: 'payment',
        data: { id: 'pay-ms-err' },
        requestId: 'req-ms-err',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('webhook legado nao desbloqueia micro-saas com valor ou moeda incompatível', async () => {
    paymentGetMock.mockResolvedValue({
      id: 'pay-ms-mismatch',
      status: 'approved',
      external_reference: 'anon_foo@bar.com',
      transaction_amount: 9.9,
      currency_id: 'USD',
      metadata: {
        isMicroSaas: true,
        resumeId: 'resume-ms-mismatch',
        email: 'foo@bar.com',
      },
    });

    await expect(service.handleWebhookNotification({
      type: 'payment', data: { id: 'pay-ms-mismatch' }, requestId: 'req-ms-mismatch',
    })).resolves.toEqual({ received: true, credited: false });

    expect(pdfRendererServiceMock.generateFromResume).not.toHaveBeenCalled();
    expect(docxGeneratorServiceMock.generateFromResume).not.toHaveBeenCalled();
    expect(mailServiceMock.sendMicroSaasDeliveryEmail).not.toHaveBeenCalled();
  });

  it('dispara o evento payment_approved para o PostHog no backend', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      ok: true,
      text: () => Promise.resolve('ok'),
    });
    global.fetch = fetchMock;

    process.env.NEXT_PUBLIC_POSTHOG_KEY = 'test-ph-key';

    resumesServiceMock.findOne.mockResolvedValue({
      id: 'resume-id-ph',
      jobDescription: 'Dev job',
      data: { name: 'John Doe' },
    });
    analysisServiceMock.getByResumeId.mockResolvedValue({
      alignmentScore: 88,
      strengths: [],
      attentionPoints: [],
      improvements: [],
      recommendations: [],
    });
    resumesServiceMock.getGeneratedPdfDownloadUrl.mockResolvedValue({
      url: 'pdf-url',
    });
    resumesServiceMock.getGeneratedDocxDownloadUrl.mockResolvedValue({
      url: 'docx-url',
    });

    const fakeOrder = {
      paymentId: 'ord-ph-123',
      userId: 'anon_john@doe.com',
      email: 'john@doe.com',
      resumeId: 'resume-id-ph',
      status: 'PENDING',
      isMicroSaas: true,
      amount: 19,
      templateId: 'harvard',
      attribution: {
        sessionId: 'session-ph-123',
        firstTouch: { utm_source: 'first-source', trafficType: 'utm' },
        lastTouch: { utm_source: 'last-source', trafficType: 'utm' },
      },
    };

    const originalSend = dynamoClientMock.send;
    dynamoClientMock.send.mockImplementation(async (command: unknown) => {
      if (command instanceof GetCommand) {
        return { Item: fakeOrder };
      }
      return { Attributes: {} };
    });

    await service.deliverMicroSaasProduct({
      orderId: 'ord-ph-123',
      mpPaymentId: 'mp-pay-123',
      userId: 'anon_john@doe.com',
      email: 'john@doe.com',
      resumeId: 'resume-id-ph',
      templateId: 'harvard',
      amount: 19,
    });

    expect(fetchMock).toHaveBeenCalled();
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain('posthog.com/capture/');
    const body = JSON.parse(options.body);
    expect(body.event).toBe('payment_approved');
    expect(body.properties.distinct_id).toBe('anon_john@doe.com');
    expect(body.properties.resumeId).toBe('resume-id-ph');
    expect(body.properties.orderId).toBe('ord-ph-123');
    expect(body.properties.amount).toBe(19);
    expect(body.properties.sessionId).toBe('session-ph-123');
    expect(body.properties.firstTouchSource).toBe('first-source');
    expect(body.properties.lastTouchSource).toBe('last-source');

    Reflect.deleteProperty(globalThis, 'fetch');
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
    dynamoClientMock.send = originalSend;
  });

  it('resume_pdf entrega e expõe somente o PDF, mesmo com DOCX e ATS existentes', async () => {
    resumesServiceMock.getGeneratedPdfDownloadUrl.mockResolvedValue({ url: 'pdf-url' });
    dynamoClientMock.send.mockImplementation((command) => {
      if (command instanceof GetCommand) {
        return Promise.resolve({ Item: {
          paymentId: 'ord_pdf', status: 'APPROVED_CREDITED', isMicroSaas: true,
          userId: 'anon_user', resumeId: 'resume-1', offerId: 'resume_pdf',
          deliverables: ['PDF'], catalogVersion: 1,
        } });
      }
      return Promise.resolve({});
    });

    const result = await service.getTransactionStatus('ord_pdf');

    expect(result).toMatchObject({ status: 'APPROVED_CREDITED', downloadUrl: 'pdf-url' });
    expect(result).not.toHaveProperty('docxUrl');
    expect(result).not.toHaveProperty('analysis');
    expect(resumesServiceMock.getGeneratedDocxDownloadUrl).not.toHaveBeenCalled();
    expect(analysisServiceMock.getByResumeId).not.toHaveBeenCalled();
  });

  it('mantém pedido aprovado funcionando sem consultar o catálogo atual', async () => {
    delete process.env.BILLING_RESUME_PDF_PRICE;
    resumesServiceMock.getGeneratedPdfDownloadUrl.mockResolvedValue({ url: 'historical-pdf' });
    dynamoClientMock.send.mockResolvedValue({ Item: {
      paymentId: 'ord_historical', status: 'APPROVED_CREDITED', isMicroSaas: true,
      userId: 'anon_user', resumeId: 'resume-1', offerId: 'resume_pdf',
      deliverables: ['PDF'], catalogVersion: 1, amount: 7, currency: 'BRL',
    } });

    await expect(service.getTransactionStatus('ord_historical')).resolves.toMatchObject({
      status: 'APPROVED_CREDITED', downloadUrl: 'historical-pdf',
    });
  });

  it('marca pedido pendente de oferta desabilitada como PRICE_STALE', async () => {
    delete process.env.BILLING_RESUME_PDF_PRICE;
    dynamoClientMock.send.mockResolvedValueOnce({ Item: {
      paymentId: 'ord_stale', status: 'PENDING', isMicroSaas: true,
      offerId: 'resume_pdf', currency: 'BRL', paymentUrl: 'provider-url',
    } }).mockResolvedValueOnce({});

    await expect(service.getTransactionStatus('ord_stale')).resolves.toEqual(expect.objectContaining({
      status: 'PRICE_STALE', isMicroSaas: true,
    }));
  });

  it('não expõe checkout de outro provedor expirado', async () => {
    dynamoClientMock.send.mockResolvedValue({ Item: {
      paymentId: 'ord_expired', provider: 'other', status: 'PENDING',
      isMicroSaas: true, paymentUrl: 'https://checkout.other.com/expired',
      checkoutExpiresAt: Date.now() - 1_000,
    } });

    await expect(service.getTransactionStatus('ord_expired')).resolves.toEqual(expect.objectContaining({
      status: 'PENDING', isMicroSaas: true,
    }));
  });

  it('compartilha a resolução de expiração com o endpoint de progresso', async () => {
    const order = {
      paymentId: 'ord_progress_expired',
      provider: 'MERCADO_PAGO',
      status: 'PENDING',
      isMicroSaas: true,
      userId: 'anon_user',
      resumeId: 'resume-1',
      amount: 19,
      currency: 'BRL',
      checkoutExpiresAt: Date.now() - 1_000,
    };
    dynamoClientMock.send.mockImplementation((command) => command instanceof GetCommand
      ? Promise.resolve({ Item: order })
      : Promise.resolve({}));

    await expect(service.getTransactionProgressWithTokenValidation(
      'ord_progress_expired',
      'edit-token',
    )).resolves.toEqual({ status: 'EXPIRED' });

    expect(resumesServiceMock.assertPublicResumeAccess).toHaveBeenCalledWith(
      'resume-1',
      'edit-token',
    );
    expect(dynamoClientMock.send.mock.calls.some(([command]) => command instanceof UpdateCommand))
      .toBe(true);
  });

  it('compartilha o productStatus dos kits com o endpoint de progresso', async () => {
    dynamoClientMock.send.mockImplementation((command) => command instanceof GetCommand
      ? Promise.resolve({ Item: {
        paymentId: 'ord_kit_progress',
        status: 'PROCESSING',
        isMicroSaas: true,
        planId: 'APPLICATION_KIT',
        userId: 'anon_user',
        resumeId: 'resume-1',
      } })
      : Promise.resolve({}));

    await expect(service.getTransactionProgressWithTokenValidation(
      'ord_kit_progress',
      'edit-token',
    )).resolves.toEqual({
      status: 'PROCESSING',
      productStatus: 'GENERATING',
    });
  });

  it.each([[9.9, 'BRL'], [19, 'USD']])('bloqueia entrega com pagamento %s %s', async (amount, currency) => {
    paymentGetMock.mockResolvedValue({ id: 'pay-bad', status: 'approved', external_reference: 'ord_bad', transaction_amount: amount, currency_id: currency });
    dynamoClientMock.send.mockImplementation((command) => command instanceof GetCommand
      ? Promise.resolve({ Item: { paymentId: 'ord_bad', status: 'PENDING', userId: 'anon_foo', isMicroSaas: true, email: 'foo@bar.com', resumeId: 'resume-1', amount: 19, currency: 'BRL' } })
      : Promise.resolve({}));
    await expect(service.handleWebhookNotification({ type: 'payment', data: { id: 'pay-bad' } }))
      .resolves.toEqual({ received: true, credited: false });
    expect(pdfRendererServiceMock.generateFromResume).not.toHaveBeenCalled();
    const update = dynamoClientMock.send.mock.calls.map(([command]) => command)
      .find((command) => command instanceof UpdateCommand);
    expect(update?.input.ExpressionAttributeValues?.[':mismatch']).toBe('PAYMENT_AMOUNT_MISMATCH');
  });

  it.each([['EXPIRED', 19, Date.now() - 1], ['PRICE_STALE', 9.9, Date.now() + 60000]])(
    'nao retorna paymentUrl para pedido %s', async (status, amount, checkoutExpiresAt) => {
    dynamoClientMock.send.mockImplementation((command) => command instanceof GetCommand
      ? Promise.resolve({ Item: { paymentId: 'ord_invalid', provider: 'MERCADO_PAGO', status: 'PENDING', isMicroSaas: true, amount, currency: 'BRL', checkoutExpiresAt, paymentUrl: 'https://mp.test/stale' } })
      : Promise.resolve({}));
    await expect(service.getTransactionStatus('ord_invalid')).resolves.toEqual(expect.objectContaining({ status, isMicroSaas: true }));
    },
  );

  it('saneia Mercado Pago pendente com preco antigo', async () => {
    dynamoClientMock.send.mockImplementation((command) => command instanceof ScanCommand
      ? Promise.resolve({ Items: [
          { paymentId: 'ord_mp', provider: 'MERCADO_PAGO', status: 'PENDING', isMicroSaas: true, amount: 9.9 },
        ] })
      : Promise.resolve({}));
    await expect(service.sanitizePendingMercadoPagoTransactions()).resolves.toBe(1);
  });

  it('nao entrega pedido antigo pago pelo mesmo valor antigo', async () => {
    paymentGetMock.mockResolvedValue({ id: 'pay-stale', status: 'approved',
      external_reference: 'ord_stale', transaction_amount: 9.9, currency_id: 'BRL' });
    dynamoClientMock.send.mockImplementation((command) => command instanceof GetCommand
      ? Promise.resolve({ Item: { paymentId: 'ord_stale', status: 'PENDING', userId: 'anon_foo',
          isMicroSaas: true, email: 'foo@bar.com', resumeId: 'resume-1', amount: 9.9 } })
      : Promise.resolve({}));

    await expect(service.handleWebhookNotification({ type: 'payment', data: { id: 'pay-stale' } }))
      .resolves.toEqual({ received: true, credited: false });
    expect(pdfRendererServiceMock.generateFromResume).not.toHaveBeenCalled();
    const update = dynamoClientMock.send.mock.calls.map(([command]) => command)
      .find((command) => command instanceof UpdateCommand);
    expect(update?.input.ExpressionAttributeValues?.[':mismatch']).toBe('PAYMENT_REQUIRES_REVIEW');
  });

  it.each(['PRICE_STALE', 'EXPIRED'])(
    'registra pagamento aprovado para pedido previamente %s sem entregar', async (initialStatus) => {
      paymentGetMock.mockResolvedValue({ id: `pay-${initialStatus}`, status: 'approved',
        external_reference: `ord_${initialStatus}`, transaction_amount: 19, currency_id: 'BRL' });
      dynamoClientMock.send.mockImplementation((command) => command instanceof GetCommand
        ? Promise.resolve({ Item: { paymentId: `ord_${initialStatus}`, status: initialStatus,
            userId: 'anon_foo', isMicroSaas: true, email: 'foo@bar.com', resumeId: 'resume-1',
            amount: 19, checkoutExpiresAt: Date.now() - 1 } })
        : Promise.resolve({}));

      await expect(service.handleWebhookNotification({
        type: 'payment', data: { id: `pay-${initialStatus}` },
      })).resolves.toEqual({ received: true, credited: false });
      expect(pdfRendererServiceMock.generateFromResume).not.toHaveBeenCalled();
      const update = dynamoClientMock.send.mock.calls.map(([command]) => command)
        .find((command) => command instanceof UpdateCommand);
      expect(update?.input.ExpressionAttributeValues).toEqual(expect.objectContaining({
        ':mismatch': 'PAYMENT_REQUIRES_REVIEW',
        ':mpPaymentId': `pay-${initialStatus}`,
      }));
    },
  );

  it('nao envia email quando falha ao persistir o checkout apos retries', async () => {
    preferenceCreateMock.mockResolvedValue({ id: 'pref-fail', init_point: 'https://mp.test/fail' });
    dynamoClientMock.send.mockImplementation((command) => command instanceof UpdateCommand
      ? Promise.reject(new Error('DynamoDB unavailable'))
      : Promise.resolve({}));

    await expect(service.createMicroSaasPreference({
      email: 'foo@bar.com',
      resumeId: 'resume-1',
      publicEditToken: 'token-1',
    }))
      .rejects.toBeInstanceOf(InternalServerErrorException);
    expect(mailServiceMock.sendOrderCreatedEmail).not.toHaveBeenCalled();
    expect(dynamoClientMock.send.mock.calls.filter(([command]) => command instanceof UpdateCommand))
      .toHaveLength(3);
  });

  it('rele status quando polling perde disputa condicional para webhook', async () => {
    let reads = 0;
    dynamoClientMock.send.mockImplementation((command) => {
      if (command instanceof GetCommand) {
        reads += 1;
        return Promise.resolve({ Item: reads === 1
          ? { paymentId: 'ord_race', provider: 'MERCADO_PAGO', status: 'PENDING',
              isMicroSaas: true, amount: 9.9, checkoutExpiresAt: Date.now() + 60_000 }
          : { paymentId: 'ord_race', provider: 'MERCADO_PAGO', status: 'PROCESSING', isMicroSaas: true } });
      }
      if (command instanceof UpdateCommand) {
        return Promise.reject(new ConditionalCheckFailedException({ message: 'race', $metadata: {} }));
      }
      return Promise.resolve({});
    });

    await expect(service.getTransactionStatus('ord_race')).resolves.toEqual(expect.objectContaining({
      status: 'PROCESSING', isMicroSaas: true,
    }));
  });
});
