import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

export interface SendMailInput {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

interface ResendErrorShape {
  message?: string;
  name?: string;
  statusCode?: number;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly resend: Resend;
  private readonly from: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('RESEND_API_KEY')?.trim();
    if (!apiKey) {
      throw new InternalServerErrorException('RESEND_API_KEY is not configured');
    }

    this.resend = new Resend(apiKey);
    const configuredFrom = this.configService.get<string>('MAIL_FROM')?.trim();
    const nodeEnv = this.configService.get<string>('NODE_ENV')?.trim();

    if (!configuredFrom && nodeEnv === 'production') {
      throw new InternalServerErrorException(
        'MAIL_FROM is required in production',
      );
    }

    this.from = configuredFrom || 'onboarding@resend.dev';
  }

  async sendEmail(input: SendMailInput): Promise<void> {
    try {
      const response = await this.resend.emails.send({
        from: this.from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
      });

      if (response?.error) throw response.error;
    } catch (error: unknown) {
      const resendError = error as ResendErrorShape;
      this.logger.error(
        JSON.stringify({
          event: 'MAIL_SEND_FAILED',
          to: input.to,
          subject: input.subject,
          reason:
            resendError?.message ||
            resendError?.name ||
            (error instanceof Error ? error.message : 'unknown_mail_error'),
          statusCode: resendError?.statusCode,
          errorName: resendError?.name,
        }),
      );
      throw new InternalServerErrorException('Failed to send transactional email');
    }
  }
}
