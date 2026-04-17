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

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MailService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'RESEND_API_KEY') return 're_test';
              if (key === 'MAIL_FROM') return 'onboarding@resend.dev';
              return undefined;
            }),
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
});
