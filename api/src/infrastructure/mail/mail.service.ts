import { Injectable, InternalServerErrorException, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SESClient, SendEmailCommand, SendRawEmailCommand, SESClientConfig } from '@aws-sdk/client-ses';
import {
  GetSuppressedDestinationCommand,
  SESv2Client,
  SESv2ClientConfig,
} from '@aws-sdk/client-sesv2';
import { MonitoringService } from '../../core/monitoring/monitoring.service';
import { LOGO_FULL_BASE64 } from './logo-base64';
import type { KitDeliveryEmailInput, MailAttachment } from './mail.types';
import { EmailCategory } from './mail.types';

export interface SendMailInput {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  /** Tipo do e-mail para tracking de métricas (ex: 'order_created', 'micro_saas_delivery') */
  type?: string;
  headers?: Record<string, string>;
  replyTo?: string;
  idempotencyKey?: string;
  /** FROM customizado para separar reputação transacional vs marketing */
  from?: string;
  category?: EmailCategory;
  attachments?: MailAttachment[];
}

export function getEmailCategory(type: string): EmailCategory {
  const normalized = type.trim().toLowerCase();
  if (normalized.includes('marketing') || normalized.includes('campaign') || normalized.includes('paywall') || normalized.includes('nurtur') || normalized.includes('recovery')) {
    return 'MARKETING';
  }
  return 'TRANSACTIONAL';
}

import {
  buildMicroSaasDeliveryHtml,
  buildMicroSaasDeliveryText,
  buildOrderCreatedHtml,
  buildOrderCreatedText,
  buildKitDeliveryHtml,
  buildKitDeliveryText,
  buildPaymentConfirmationHtml,
  buildPaymentConfirmationText,
  MicroSaasDeliveryInput,
  OrderCreatedEmailInput,
  PaymentConfirmationEmailInput,
} from './templates/transactional.templates';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly sesClient: SESClient;
  private readonly sesv2Client: SESv2Client;
  private readonly from: string;

  constructor(
    private readonly configService: ConfigService,
    @Optional() private readonly monitoringService?: MonitoringService,
  ) {
    const region = this.configService.get<string>('AWS_REGION') || 'us-east-2';
    const accessKeyId = this.configService.get<string>('PROVIDER_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>('PROVIDER_SECRET_ACCESS_KEY');

    const config: SESClientConfig = { region };

    if (accessKeyId && secretAccessKey) {
      config.credentials = {
        accessKeyId,
        secretAccessKey,
      };
    }

    this.sesClient = new SESClient(config);
    this.sesv2Client = new SESv2Client(config as SESv2ClientConfig);
    const configuredFrom = this.configService.get<string>('MAIL_FROM')?.trim();
    const nodeEnv = this.configService.get<string>('NODE_ENV')?.trim();

    if (!configuredFrom && nodeEnv === 'production') {
      throw new InternalServerErrorException(
        'MAIL_FROM is required in production',
      );
    }

    this.from = configuredFrom || 'mail@applin.com.br';
  }

  async isEmailSuppressed(email: string): Promise<boolean> {
    try {
      const response = await this.sesv2Client.send(
        new GetSuppressedDestinationCommand({ EmailAddress: email }),
      );
      return Boolean(response.SuppressedDestination);
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'NotFoundException') {
        return false;
      }
      this.logger.warn(
        `Error checking SES suppression for ${email}: ${error instanceof Error ? error.message : 'unknown'}`,
      );
      return false;
    }
  }

  private resolveFrom(input: SendMailInput): string {
    return input.from || this.from;
  }

  private buildRawEmail(input: SendMailInput): string {
    if (input.attachments?.length) return this.buildRawEmailWithAttachments(input);
    const mixedBoundary = `----=_Part_Mixed_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    const altBoundary = `----=_Part_Alt_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    const toHeader = Array.isArray(input.to) ? input.to.join(', ') : input.to;
    const headersList: string[] = [];
    const fromAddress = this.resolveFrom(input);

    headersList.push(`From: ${fromAddress}`);
    headersList.push(`To: ${toHeader}`);
    headersList.push(`Subject: =?UTF-8?B?${Buffer.from(input.subject).toString('base64')}?=`);
    headersList.push(`Reply-To: ${input.replyTo || 'suporte@applin.com.br'}`);
    headersList.push('MIME-Version: 1.0');

    if (input.headers) {
      for (const [key, value] of Object.entries(input.headers)) {
        headersList.push(`${key}: ${value}`);
      }
    }

    const hasLogo = input.html && input.html.includes('cid:logo-full');

    if (hasLogo) {
      headersList.push(`Content-Type: multipart/related; boundary="${mixedBoundary}"`);
      headersList.push('');

      const bodyParts: string[] = [];
      bodyParts.push(`--${mixedBoundary}`);
      bodyParts.push(`Content-Type: multipart/alternative; boundary="${altBoundary}"`);
      bodyParts.push('');

      if (input.text) {
        bodyParts.push(`--${altBoundary}`);
        bodyParts.push('Content-Type: text/plain; charset=UTF-8');
        bodyParts.push('Content-Transfer-Encoding: base64');
        bodyParts.push('');
        bodyParts.push(Buffer.from(input.text).toString('base64'));
      }

      bodyParts.push(`--${altBoundary}`);
      bodyParts.push('Content-Type: text/html; charset=UTF-8');
      bodyParts.push('Content-Transfer-Encoding: base64');
      bodyParts.push('');
      bodyParts.push(Buffer.from(input.html).toString('base64'));
      bodyParts.push(`--${altBoundary}--`);

      bodyParts.push(`--${mixedBoundary}`);
      bodyParts.push('Content-Type: image/png; name="logo-full.png"');
      bodyParts.push('Content-Transfer-Encoding: base64');
      bodyParts.push('Content-ID: <logo-full>');
      bodyParts.push('Content-Disposition: inline; filename="logo-full.png"');
      bodyParts.push('');

      const base64Logo = LOGO_FULL_BASE64.replace(/\s/g, '');
      const chunks = base64Logo.match(/.{1,76}/g) || [];
      bodyParts.push(...chunks);

      bodyParts.push(`--${mixedBoundary}--`);

      return [...headersList, ...bodyParts].join('\r\n');
    } else {
      headersList.push(`Content-Type: multipart/alternative; boundary="${altBoundary}"`);
      headersList.push('');

      const bodyParts: string[] = [];

      if (input.text) {
        bodyParts.push(`--${altBoundary}`);
        bodyParts.push('Content-Type: text/plain; charset=UTF-8');
        bodyParts.push('Content-Transfer-Encoding: base64');
        bodyParts.push('');
        bodyParts.push(Buffer.from(input.text).toString('base64'));
      }

      bodyParts.push(`--${altBoundary}`);
      bodyParts.push('Content-Type: text/html; charset=UTF-8');
      bodyParts.push('Content-Transfer-Encoding: base64');
      bodyParts.push('');
      bodyParts.push(Buffer.from(input.html).toString('base64'));
      bodyParts.push(`--${altBoundary}--`);

      return [...headersList, ...bodyParts].join('\r\n');
    }
  }

  private buildRawEmailWithAttachments(input: SendMailInput): string {
    const mixedBoundary = `----=_Part_Mixed_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    const altBoundary = `----=_Part_Alt_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    const relatedBoundary = `----=_Part_Related_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    const toHeader = Array.isArray(input.to) ? input.to.join(', ') : input.to;
    const fromAddress = this.resolveFrom(input);
    const headers = [
      `From: ${fromAddress}`, `To: ${toHeader}`,
      `Subject: =?UTF-8?B?${Buffer.from(input.subject).toString('base64')}?=`,
      `Reply-To: ${input.replyTo || 'suporte@applin.com.br'}`, 'MIME-Version: 1.0',
      `Content-Type: multipart/mixed; boundary="${mixedBoundary}"`, '',
    ];
    if (input.headers) {
      headers.splice(headers.length - 1, 0, ...Object.entries(input.headers).map(([key, value]) => `${key}: ${value}`));
    }
    const bodyBoundary = input.html.includes('cid:logo-full') ? relatedBoundary : altBoundary;
    const bodyParts = [
      `--${mixedBoundary}`,
      `Content-Type: ${input.html.includes('cid:logo-full') ? `multipart/related; boundary="${relatedBoundary}"` : `multipart/alternative; boundary="${altBoundary}"`}`,
      '',
      `--${bodyBoundary}`, 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '',
      Buffer.from(input.text ?? '').toString('base64'),
      `--${bodyBoundary}`, 'Content-Type: text/html; charset=UTF-8', 'Content-Transfer-Encoding: base64', '',
      Buffer.from(input.html).toString('base64'),
    ];
    if (input.html.includes('cid:logo-full')) {
      bodyParts.push(`--${bodyBoundary}`, 'Content-Type: image/png; name="logo-full.png"', 'Content-Transfer-Encoding: base64', 'Content-ID: <logo-full>', 'Content-Disposition: inline; filename="logo-full.png"', '', ...this.wrapBase64(Buffer.from(LOGO_FULL_BASE64, 'base64')));
    }
    bodyParts.push(`--${bodyBoundary}--`);
    for (const attachment of input.attachments ?? []) {
      const filename = attachment.filename.replace(/[\r\n"\\]/g, '_');
      bodyParts.push(`--${mixedBoundary}`, `Content-Type: ${attachment.contentType}; name="${filename}"`, 'Content-Transfer-Encoding: base64', `Content-Disposition: attachment; filename="${filename}"`, '', ...this.wrapBase64(attachment.content));
    }
    bodyParts.push(`--${mixedBoundary}--`);
    return [...headers, ...bodyParts].join('\r\n');
  }

  private wrapBase64(content: Buffer): string[] {
    return (content.toString('base64').match(/.{1,76}/g) ?? ['']);
  }

  async sendEmail(input: SendMailInput): Promise<void> {
    const emailType = input.type || 'unknown';
    const category = input.category ?? getEmailCategory(emailType);
    if (category === 'MARKETING') {
      this.logger.warn(JSON.stringify({
        event: 'EMAIL_MARKETING_BLOCKED',
        type: emailType,
        to: input.to,
        timestamp: Date.now(),
      }));
      return;
    }
    try {
      const hasHeaders = input.headers && Object.keys(input.headers).length > 0;
      const hasLogo = input.html && input.html.includes('cid:logo-full');
      const hasAttachments = Boolean(input.attachments?.length);

      if (hasHeaders || hasLogo || hasAttachments) {
        const rawMessage = this.buildRawEmail(input);
        const command = new SendRawEmailCommand({
          RawMessage: {
            Data: Buffer.from(rawMessage),
          },
        });
        await this.sesClient.send(command);
      } else {
        const fromAddress = this.resolveFrom(input);
        const command = new SendEmailCommand({
          Source: fromAddress,
          Destination: {
            ToAddresses: Array.isArray(input.to) ? input.to : [input.to],
          },
          ReplyToAddresses: [input.replyTo || 'suporte@applin.com.br'],
          Message: {
            Subject: {
              Data: input.subject,
              Charset: 'UTF-8',
            },
            Body: {
              Html: {
                Data: input.html,
                Charset: 'UTF-8',
              },
              ...(input.text
                ? {
                    Text: {
                      Data: input.text,
                      Charset: 'UTF-8',
                    },
                  }
                : {}),
            },
          },
        });
        await this.sesClient.send(command);
      }

      this.monitoringService?.trackEmailSent(emailType);
    } catch (error: unknown) {
      this.monitoringService?.trackEmailFailed(emailType);
      this.logger.error(
        JSON.stringify({
          event: 'MAIL_SEND_FAILED',
          to: input.to,
          subject: input.subject,
          type: emailType,
          reason: error instanceof Error ? error.message : 'unknown_ses_error',
        }),
      );
      throw new InternalServerErrorException('Failed to send transactional email');
    }
  }

  async sendCategorizedEmail(input: SendMailInput & { category: EmailCategory }): Promise<void> {
    return this.sendEmail(input);
  }  async sendMicroSaasDeliveryEmail(input: MicroSaasDeliveryInput): Promise<void> {
    const isPdfOnly = input.offerId === 'PDF_ONLY' || input.offerId === 'resume_pdf';
    const subject = isPdfOnly
      ? 'Seu currículo em PDF está pronto | Applin'
      : 'Seu currículo otimizado está pronto | Applin';

    await this.sendEmail({
      to: input.to,
      subject,
      type: 'micro_saas_delivery',
      html: buildMicroSaasDeliveryHtml(input),
      text: buildMicroSaasDeliveryText(input),
    });
  }

  async sendKitDeliveryEmail(input: KitDeliveryEmailInput): Promise<void> {
    const attachmentMetadata = input.attachments.map(({ filename, label, sizeBytes }) => ({
      filename,
      label: label ?? filename,
      sizeBytes,
    }));

    await this.sendEmail({
      to: input.to,
      subject: input.candidateName?.trim()
        ? `Seu material está pronto, ${input.candidateName.trim().split(/\s+/)[0]} | Applin`
        : 'Seu material está pronto | Applin',
      type: 'service_delivery',
      html: buildKitDeliveryHtml({
        attachments: attachmentMetadata,
        candidateName: input.candidateName,
        targetRole: input.targetRole,
        supportWhatsAppUrl: input.supportWhatsAppUrl ?? process.env.SUPPORT_WHATSAPP_URL,
      }),
      text: buildKitDeliveryText({
        attachments: attachmentMetadata,
        candidateName: input.candidateName,
        targetRole: input.targetRole,
        supportWhatsAppUrl: input.supportWhatsAppUrl ?? process.env.SUPPORT_WHATSAPP_URL,
      }),
      attachments: input.attachments,
      idempotencyKey: input.idempotencyKey,
    });
  }

  async sendOrderCreatedEmail(input: OrderCreatedEmailInput): Promise<void> {
    await this.sendEmail({
      to: input.to,
      type: 'order_created',
      subject: 'Acesse seu pedido | Applin',
      html: buildOrderCreatedHtml(input),
      text: buildOrderCreatedText(input),
    });
  }

  async sendPaymentConfirmationEmail(input: PaymentConfirmationEmailInput): Promise<void> {
    await this.sendEmail({
      to: input.to,
      type: 'payment_confirmation',
      subject: 'Pagamento confirmado — gerando seu currículo | Applin',
      html: buildPaymentConfirmationHtml(input),
      text: buildPaymentConfirmationText(input),
    });
  }
}
