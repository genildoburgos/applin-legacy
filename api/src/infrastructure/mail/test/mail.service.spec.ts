import { InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { MailService } from '../mail.service';
import { MonitoringService } from '../../../core/monitoring/monitoring.service';

const sendMock = jest.fn();

jest.mock('@aws-sdk/client-ses', () => {
  return {
    SESClient: jest.fn().mockImplementation(() => ({
      send: sendMock,
    })),
    SendEmailCommand: jest.fn().mockImplementation((args) => ({
      type: 'SendEmailCommand',
      ...args,
    })),
    SendRawEmailCommand: jest.fn().mockImplementation((args) => ({
      type: 'SendRawEmailCommand',
      ...args,
    })),
  };
});

describe('MailService', () => {
  let service: MailService;
  let configValues: Record<string, string | undefined>;
  let monitoringServiceMock: { trackEmailSent: jest.Mock; trackEmailFailed: jest.Mock };

  beforeEach(async () => {
    jest.clearAllMocks();
    configValues = {
      AWS_REGION: 'us-east-2',
      PROVIDER_ACCESS_KEY_ID: 'test-key',
      PROVIDER_SECRET_ACCESS_KEY: 'test-secret',
      MAIL_FROM: 'mail@apllin.com.br',
      NODE_ENV: 'test',
    };

    monitoringServiceMock = {
      trackEmailSent: jest.fn(),
      trackEmailFailed: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MailService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => configValues[key]),
          },
        },
        {
          provide: MonitoringService,
          useValue: monitoringServiceMock,
        },
      ],
    }).compile();

    service = module.get<MailService>(MailService);
  });

  it('sends email using SES SendEmailCommand when no headers or logo are provided', async () => {
    sendMock.mockResolvedValue({ MessageId: 'msg-1' });

    await service.sendEmail({
      to: 'user@example.com',
      subject: 'Hello',
      html: '<p>Test</p>',
      text: 'Test',
      replyTo: 'custom-reply@example.com',
    });

    expect(sendMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'SendEmailCommand',
        Source: 'mail@apllin.com.br',
        Destination: {
          ToAddresses: ['user@example.com'],
        },
        ReplyToAddresses: ['custom-reply@example.com'],
        Message: {
          Subject: {
            Data: 'Hello',
            Charset: 'UTF-8',
          },
          Body: {
            Html: {
              Data: '<p>Test</p>',
              Charset: 'UTF-8',
            },
            Text: {
              Data: 'Test',
              Charset: 'UTF-8',
            },
          },
        },
      }),
    );
  });

  it('sends email using SES SendRawEmailCommand when headers are provided', async () => {
    sendMock.mockResolvedValue({ MessageId: 'msg-2' });

    await service.sendEmail({
      to: 'user@example.com',
      subject: 'Hello with Headers',
      html: '<p>Test Headers</p>',
      headers: {
        'List-Unsubscribe': '<https://unsubscribe.me>',
      },
    });

    expect(sendMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'SendRawEmailCommand',
        RawMessage: expect.any(Object),
      }),
    );
  });

  it('sends email using SES SendRawEmailCommand when logo inline image is present', async () => {
    sendMock.mockResolvedValue({ MessageId: 'msg-3' });

    await service.sendEmail({
      to: 'user@example.com',
      subject: 'Hello with Logo',
      html: '<p>Test Logo <img src="cid:logo-full" /></p>',
    });

    expect(sendMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'SendRawEmailCommand',
        RawMessage: expect.any(Object),
      }),
    );
  });

  it('sends attachments using multipart/mixed without dropping the HTML body', async () => {
    sendMock.mockResolvedValue({ MessageId: 'msg-attachment' });

    await service.sendEmail({
      to: 'user@example.com', subject: 'Kit', html: '<p>Arquivos anexados</p>', text: 'Arquivos anexados',
      attachments: [{ filename: 'resume.pdf', contentType: 'application/pdf', content: Buffer.from('pdf-content') }],
    });

    const command = sendMock.mock.calls[0][0];
    const raw = command.RawMessage.Data.toString();
    expect(raw).toContain('multipart/mixed');
    expect(raw).toContain('filename="resume.pdf"');
    expect(raw).toContain(Buffer.from('pdf-content').toString('base64'));
  });

  it('throws internal server error when SES send fails', async () => {
    sendMock.mockRejectedValueOnce(new Error('boom'));

    await expect(
      service.sendEmail({
        to: 'user@example.com',
        subject: 'Hello',
        html: '<p>Test</p>',
      }),
    ).rejects.toBeInstanceOf(InternalServerErrorException);
  });

  it('throws when MAIL_FROM is missing in production', async () => {
    configValues.MAIL_FROM = undefined;
    configValues.NODE_ENV = 'production';

    await expect(
      Test.createTestingModule({
        providers: [
          MailService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn((key: string) => configValues[key]),
            },
          },
          {
            provide: MonitoringService,
            useValue: monitoringServiceMock,
          },
        ],
      }).compile(),
    ).rejects.toThrow(InternalServerErrorException);
  });

  it('calls trackEmailSent with the correct type on success', async () => {
    sendMock.mockResolvedValue({ MessageId: 'msg-1' });

    await service.sendEmail({
      to: 'user@example.com',
      subject: 'Hello',
      html: '<p>Test</p>',
      type: 'order_created',
    });

    expect(monitoringServiceMock.trackEmailSent).toHaveBeenCalledWith('order_created');
    expect(monitoringServiceMock.trackEmailFailed).not.toHaveBeenCalled();
  });

  it('calls trackEmailFailed with the correct type on SES error', async () => {
    sendMock.mockRejectedValueOnce(new Error('SES down'));

    await expect(
      service.sendEmail({
        to: 'user@example.com',
        subject: 'Hello',
        html: '<p>Test</p>',
        type: 'micro_saas_delivery',
      }),
    ).rejects.toBeInstanceOf(InternalServerErrorException);

    expect(monitoringServiceMock.trackEmailFailed).toHaveBeenCalledWith('micro_saas_delivery');
    expect(monitoringServiceMock.trackEmailSent).not.toHaveBeenCalled();
  });

  describe('Transactional Templates (PT-BR)', () => {
    it('sends micro saas delivery email with correct PT-BR subject and content', async () => {
      sendMock.mockResolvedValue({ MessageId: 'msg-delivery' });

      await service.sendMicroSaasDeliveryEmail({
        to: 'user@example.com',
        resumeDownloadUrl: 'https://applin.com.br/download/pdf',
        docxDownloadUrl: 'https://applin.com.br/download/docx',
        atsReport: {
          alignmentScore: 85,
          strengths: ['Experiência relevante'],
          attentionPoints: ['Falta certificação'],
          improvements: [{ title: 'Resumo', description: 'Mais focado' }],
          recommendations: ['Aplicar para vagas seniores'],
        },
      });

      expect(sendMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'SendEmailCommand',
          Message: expect.objectContaining({
            Subject: {
              Data: 'Seu currículo otimizado está pronto | Applin',
              Charset: 'UTF-8',
            },
          }),
        }),
      );
    });

    it('sends order created email with correct PT-BR subject', async () => {
      sendMock.mockResolvedValue({ MessageId: 'msg-order' });

      await service.sendOrderCreatedEmail({
        to: 'user@example.com',
        orderId: 'ord_123',
        orderPageUrl: 'https://applin.com.br/pedido/ord_123',
      });

      expect(sendMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'SendEmailCommand',
          Message: expect.objectContaining({
            Subject: {
              Data: 'Acesse seu pedido | Applin',
              Charset: 'UTF-8',
            },
          }),
        }),
      );
    });

    it('sends payment confirmation email with correct PT-BR subject', async () => {
      sendMock.mockResolvedValue({ MessageId: 'msg-payment' });

      await service.sendPaymentConfirmationEmail({
        to: 'user@example.com',
        orderId: 'ord_123',
        orderPageUrl: 'https://applin.com.br/pedido/ord_123',
        amount: 29.9,
      });

      expect(sendMock).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'SendEmailCommand',
          Message: expect.objectContaining({
            Subject: {
              Data: 'Pagamento confirmado — gerando seu currículo | Applin',
              Charset: 'UTF-8',
            },
          }),
        }),
      );
    });
  });
});
