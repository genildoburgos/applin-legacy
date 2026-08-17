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

  it('includes List-Unsubscribe headers for all paywall recovery emails, including paywall_recovery_1', async () => {
    sendMock.mockResolvedValue({ MessageId: 'msg-1' });

    // Cenário 1: paywall_recovery_1 (deve incluir headers de unsubscribe)
    await service.sendPaywallRecoveryEmail({
      id: 'id-1',
      to: 'user@example.com',
      resumeId: 'res-1',
      publicEditToken: 'token-1',
      candidateName: 'John Doe',
      generatedAt: new Date(),
      type: 'paywall_recovery_1',
    });

    // Com headers customizados de unsubscribe, chama SendRawEmailCommand
    expect(sendMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        type: 'SendRawEmailCommand',
        RawMessage: expect.any(Object),
      }),
    );

    // Cenário 2: paywall_recovery_3 (deve incluir headers de unsubscribe)
    await service.sendPaywallRecoveryEmail({
      id: 'id-3',
      to: 'user@example.com',
      resumeId: 'res-3',
      publicEditToken: 'token-3',
      candidateName: 'John Doe',
      generatedAt: new Date(),
      type: 'paywall_recovery_3',
    });

    // Com headers customizados de unsubscribe, chama SendRawEmailCommand
    expect(sendMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        type: 'SendRawEmailCommand',
        RawMessage: expect.any(Object),
      }),
    );
  });

  it('classifies recovery email types into the marketing category', async () => {
    configValues.MAIL_FROM_MARKETING = 'marketing-sender@applin.com.br';
    configValues.MAIL_FROM = 'transactional-sender@applin.com.br';

    sendMock.mockResolvedValue({ MessageId: 'msg-marketing' });

    await service.sendPaywallRecoveryEmail({
      to: 'lead@example.com',
      candidateName: 'Lead',
      type: 'paywall_recovery_1',
      resumeId: 'resume-1',
      publicEditToken: 'token',
      generatedAt: new Date(),
    });

    expect(sendMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        type: 'SendRawEmailCommand',
        RawMessage: expect.any(Object),
      }),
    );
    
    const sentBuffer = sendMock.mock.calls[sendMock.mock.calls.length - 1][0].RawMessage.Data;
    const sentString = Buffer.from(sentBuffer).toString('utf-8');
    expect(sentString).toContain('From: marketing-sender@applin.com.br');
    expect(sentString).toContain('List-Unsubscribe:');
  });
});
