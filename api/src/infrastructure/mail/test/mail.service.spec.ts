import { InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { MailService } from '../mail.service';

const sendMock = jest.fn();

jest.mock('resend', () => ({
  Resend: jest.fn().mockImplementation(() => ({
    emails: {
      send: sendMock,
    },
  })),
}));

describe('MailService', () => {
  let service: MailService;
  let configValues: Record<string, string | undefined>;

  beforeEach(async () => {
    jest.clearAllMocks();
    configValues = {
      RESEND_API_KEY: 're_test',
      MAIL_FROM: 'onboarding@resend.dev',
      NODE_ENV: 'test',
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
      ],
    }).compile();

    service = module.get<MailService>(MailService);
  });

  it('sends email using resend', async () => {
    sendMock.mockResolvedValue({ id: 'email-1' });

    await service.sendEmail({
      to: 'user@example.com',
      subject: 'Hello',
      html: '<p>Test</p>',
      text: 'Test',
    });

    expect(sendMock).toHaveBeenCalledWith({
      from: 'onboarding@resend.dev',
      to: 'user@example.com',
      subject: 'Hello',
      html: '<p>Test</p>',
      text: 'Test',
    });
  });

  it('throws internal server error when resend fails', async () => {
    sendMock.mockRejectedValueOnce(new Error('boom'));

    await expect(
      service.sendEmail({
        to: 'user@example.com',
        subject: 'Hello',
        html: '<p>Test</p>',
      }),
    ).rejects.toBeInstanceOf(InternalServerErrorException);
  });

  it('throws internal server error when resend returns api error payload', async () => {
    sendMock.mockResolvedValueOnce({
      data: null,
      error: {
        name: 'validation_error',
        message: 'Invalid from address',
        statusCode: 422,
      },
    });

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
        ],
      }).compile(),
    ).rejects.toThrow(InternalServerErrorException);
  });
});
