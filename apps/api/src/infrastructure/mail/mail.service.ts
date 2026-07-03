import { Injectable, InternalServerErrorException, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { MonitoringService } from '../../core/monitoring/monitoring.service';
import { EmailCampaignType } from '../../core/email-campaigns/entities/email-campaign-record.entity';
import { PersonalizedRecoveryData } from '../../core/email-campaigns/recovery-email-enricher/personalized-recovery-data.interface';
import { generateUnsubscribeToken } from '../../core/email-campaigns/unsubscribe-token.util';
import {
  buildPaywallRecoverySubject,
  buildPaywallRecoveryHtml,
  buildPaywallRecoveryText,
} from './templates/recovery.templates';
import { LOGO_FULL_BASE64 } from './logo-base64';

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
}

import {
  buildMicroSaasDeliveryHtml,
  buildMicroSaasDeliveryText,
  buildOrderCreatedHtml,
  buildOrderCreatedText,
  buildLeadCaptureHtml,
  buildLeadCaptureText,
  MicroSaasDeliveryInput,
  OrderCreatedEmailInput,
  LeadCaptureEmailInput,
} from './templates/transactional.templates';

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

  constructor(
    private readonly configService: ConfigService,
    @Optional() private readonly monitoringService?: MonitoringService,
  ) {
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
    const emailType = input.type || 'unknown';
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const payload: Record<string, any> = {
        from: this.from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text: input.text,
        headers: input.headers,
        replyTo: input.replyTo || 'suporte@applin.com.br',
      };

      if (input.html && input.html.includes('cid:logo-full')) {
        payload.attachments = [
          {
            content: Buffer.from(LOGO_FULL_BASE64, 'base64'),
            filename: 'logo-full.png',
            contentId: 'logo-full',
          },
        ];
      }

      const response = await (input.idempotencyKey
        ? this.resend.emails.send(payload as Parameters<typeof this.resend.emails.send>[0], { idempotencyKey: input.idempotencyKey })
        : this.resend.emails.send(payload as Parameters<typeof this.resend.emails.send>[0]));

      if (response?.error) throw response.error;

      this.monitoringService?.trackEmailSent(emailType);
    } catch (error: unknown) {
      this.monitoringService?.trackEmailFailed(emailType);
      const resendError = error as ResendErrorShape;
      this.logger.error(
        JSON.stringify({
          event: 'MAIL_SEND_FAILED',
          to: input.to,
          subject: input.subject,
          type: emailType,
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

  async sendMicroSaasDeliveryEmail(input: MicroSaasDeliveryInput): Promise<void> {
    await this.sendEmail({
      to: input.to,
      subject: 'Seu currículo otimizado chegou! - Applin',
      type: 'micro_saas_delivery',
      html: buildMicroSaasDeliveryHtml(input),
      text: buildMicroSaasDeliveryText(input),
    });
  }

  async sendOrderCreatedEmail(input: OrderCreatedEmailInput): Promise<void> {
    await this.sendEmail({
      to: input.to,
      type: 'order_created',
      subject: 'Seu pedido foi criado — acesse aqui para baixar',
      html: buildOrderCreatedHtml(input),
      text: buildOrderCreatedText(input),
    });
  }

  async sendLeadCaptureEmail(input: LeadCaptureEmailInput): Promise<void> {
    await this.sendEmail({
      to: input.to,
      type: 'lead_capture_template',
      subject: 'Seu Template de Currículo ATS-Friendly chegou',
      html: buildLeadCaptureHtml(input),
      text: buildLeadCaptureText(input),
    });
  }

  async sendPaywallRecoveryEmail(input: PaywallRecoveryEmailInput): Promise<void> {
    const campaignType = input.type || 'paywall_recovery_1';
    const subject = buildPaywallRecoverySubject(campaignType, input.candidateName);
    const frontendUrl = this.configService.get<string>('FRONTEND_URL') ?? 'https://applin.com.br';
    const apiUrl = this.configService.get<string>('NEXT_PUBLIC_API_URL') ?? 'https://api.applin.com.br';
    const checkoutUrl = `${frontendUrl}/canvas?resumeId=${input.resumeId}${
      input.publicEditToken ? `&token=${input.publicEditToken}` : ''
    }`;
    const rawPrice = this.configService.get<string>('BILLING_MICRO_SAAS_PRICE');
    const price = rawPrice ? `R$ ${rawPrice.replace('.', ',')}` : 'R$ 9,90';

    // Gera URL de unsubscribe HTTP (HMAC-SHA256) — substitui o mailto: que não funciona
    const unsubscribeSecret =
      this.configService.get<string>('UNSUBSCRIBE_SECRET') ?? 'applin-unsub-secret';
    const unsubscribeToken = generateUnsubscribeToken(input.to, unsubscribeSecret);
    const unsubscribeUrl = `${apiUrl}/email-campaigns/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;

    await this.sendEmail({
      to: input.to,
      subject,
      type: campaignType,
      html: buildPaywallRecoveryHtml({
        ...input,
        checkoutUrl,
        type: campaignType,
        campaignId: input.id,
        frontendUrl,
        price,
        unsubscribeUrl,
        personalizedData: input.personalizedData ?? null,
      }),
      text: buildPaywallRecoveryText({
        ...input,
        checkoutUrl,
        type: campaignType,
        campaignId: input.id,
        frontendUrl,
        price,
        unsubscribeUrl,
        personalizedData: input.personalizedData ?? null,
      }),
      headers: {
        // RFC 8058 One-Click Unsubscribe — aponta para endpoint HTTP real
        'List-Unsubscribe': `<${unsubscribeUrl}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
      idempotencyKey: input.id,
    });
  }
}

export interface PaywallRecoveryEmailInput {
  id?: string;
  to: string;
  resumeId: string;
  publicEditToken?: string;
  candidateName?: string;
  generatedAt: Date;
  type?: EmailCampaignType;
  /** Dados personalizados pré-enriquecidos. Se null, template usa conteúdo genérico. */
  personalizedData?: PersonalizedRecoveryData | null;
}

