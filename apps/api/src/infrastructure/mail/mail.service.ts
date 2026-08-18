import { Injectable, InternalServerErrorException, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SESClient, SendEmailCommand, SendRawEmailCommand, SESClientConfig } from '@aws-sdk/client-ses';
import {
  GetSuppressedDestinationCommand,
  SESv2Client,
  SESv2ClientConfig,
} from '@aws-sdk/client-sesv2';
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
  /** FROM customizado para separar reputação transacional vs marketing */
  from?: string;
}

export type EmailCategory = 'TRANSACTIONAL' | 'MARKETING_LEAD' | 'MARKETING_RECOVERY';

export function getEmailCategory(type: string): EmailCategory {
  const recoveryTypes = [
    'paywall_recovery_1',
    'paywall_recovery_2',
    'paywall_recovery_3',
    'paywall_recovery_4',
    'paywall_recovery_5',
    'paid_customer_usage_check',
    'paid_customer_feedback',
    'paid_customer_testimonial_request',
    'paid_customer_repurchase_soft',
    'paid_customer_reactivation',
  ];
  if (recoveryTypes.includes(type)) {
    return 'MARKETING_RECOVERY';
  }
  return 'TRANSACTIONAL';
}

import {
  buildMicroSaasDeliveryHtml,
  buildMicroSaasDeliveryText,
  buildOrderCreatedHtml,
  buildOrderCreatedText,
  buildAppAuthChallengeHtml,
  buildAppAuthChallengeText,
  buildKitDeliveryHtml,
  buildKitDeliveryText,
  MicroSaasDeliveryInput,
  OrderCreatedEmailInput,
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

  /** Retorna o FROM adequado: personalizado para campanhas, padrão para transacionais */
  private resolveFrom(input: SendMailInput): string {
    if (input.from) return input.from;

    const category = getEmailCategory(input.type || 'unknown');
    if (category === 'MARKETING_LEAD' || category === 'MARKETING_RECOVERY') {
      const marketingFrom = this.configService.get<string>('MAIL_FROM_MARKETING')?.trim();
      return marketingFrom || this.from;
    }

    return this.from;
  }

  private buildRawEmail(input: SendMailInput): string {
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

  async sendEmail(input: SendMailInput): Promise<void> {
    const emailType = input.type || 'unknown';
    const category = getEmailCategory(emailType);

    // Se for marketing (lead ou recovery) e não tiver List-Unsubscribe, gera e injeta os headers automaticamente
    if ((category === 'MARKETING_LEAD' || category === 'MARKETING_RECOVERY') && (!input.headers || !input.headers['List-Unsubscribe'])) {
      const recipient = Array.isArray(input.to) ? input.to[0] : input.to;
      if (recipient) {
        const apiUrl = this.configService.get<string>('NEXT_PUBLIC_API_URL') ?? 'https://api.applin.com.br';
        const unsubscribeSecret = this.configService.get<string>('UNSUBSCRIBE_SECRET') ?? 'applin-unsub-secret';
        const unsubscribeToken = generateUnsubscribeToken(recipient, unsubscribeSecret);
        const unsubscribeUrl = `${apiUrl}/email-campaigns/unsubscribe?token=${encodeURIComponent(unsubscribeToken)}`;
        
        input.headers = {
          ...input.headers,
          'List-Unsubscribe': `<${unsubscribeUrl}>`,
          'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
        };
      }
    }

    try {
      const hasHeaders = input.headers && Object.keys(input.headers).length > 0;
      const hasLogo = input.html && input.html.includes('cid:logo-full');

      if (hasHeaders || hasLogo) {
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

  async sendMicroSaasDeliveryEmail(input: MicroSaasDeliveryInput): Promise<void> {
    const lang = input.lang === 'en' ? 'en' : input.lang === 'es' ? 'es' : 'pt';
    const isPdfOnly = input.offerId === 'PDF_ONLY' || input.offerId === 'resume_pdf';
    const subjects = isPdfOnly ? {
      pt: 'Seu currículo em PDF está pronto! - Applin',
      en: 'Your PDF resume is ready! - Applin',
      es: '¡Tu currículum en PDF está listo! - Applin'
    } : {
      pt: 'Seu currículo completo está pronto! - Applin',
      en: 'Your complete resume is ready! - Applin',
      es: '¡Tu currículum completo está listo! - Applin'
    };
    await this.sendEmail({
      to: input.to,
      subject: subjects[lang],
      type: 'micro_saas_delivery',
      html: buildMicroSaasDeliveryHtml(input),
      text: buildMicroSaasDeliveryText(input),
    });
  }

  async sendAppAuthChallengeEmail(input: {
    email: string;
    code: string;
    expiresInMinutes: number;
  }): Promise<void> {
    await this.sendEmail({
      to: input.email,
      subject: 'Seu código de acesso ao Applin',
      text: buildAppAuthChallengeText(input),
      html: buildAppAuthChallengeHtml(input),
      type: 'app_auth_challenge',
    });
  }

  async sendKitDeliveryEmail(input: { to: string; links: string[] }): Promise<void> {
    await this.sendEmail({
      to: input.to,
      subject: 'Seu Kit de Carreira está pronto',
      type: 'kit_delivery',
      html: buildKitDeliveryHtml(input.links),
      text: buildKitDeliveryText(input.links),
    });
  }

  async sendOrderCreatedEmail(input: OrderCreatedEmailInput): Promise<void> {
    const lang = input.lang === 'en' ? 'en' : input.lang === 'es' ? 'es' : 'pt';
    const subjects = {
      pt: 'Seu pedido foi criado — acesse aqui para baixar',
      en: 'Your order was created — access here to download',
      es: 'Tu pedido ha sido creado — accede aquí para descargar'
    };
    await this.sendEmail({
      to: input.to,
      type: 'order_created',
      subject: subjects[lang],
      html: buildOrderCreatedHtml(input),
      text: buildOrderCreatedText(input),
    });
  }

  async sendPaywallRecoveryEmail(input: PaywallRecoveryEmailInput): Promise<void> {
    const campaignType = input.type || 'paywall_recovery_1';
    const subject = buildPaywallRecoverySubject(campaignType, input.candidateName, input.lang);
    const frontendUrl = this.configService.get<string>('FRONTEND_URL') ?? 'https://applin.com.br';
    const apiUrl = this.configService.get<string>('NEXT_PUBLIC_API_URL') ?? 'https://api.applin.com.br';
    const checkoutUrl = `${frontendUrl}/canvas?resumeId=${input.resumeId}${
      input.publicEditToken ? `&token=${input.publicEditToken}` : ''
    }`;

    let price = 'R$ 19,00';
    if (input.offerCode === 'PDF_ONLY') {
      const rawPricePdf = this.configService.get<string>('BILLING_OFFER_PDF_ONLY_PRICE_BRL') || this.configService.get<string>('BILLING_RESUME_PDF_PRICE');
      price = rawPricePdf ? `R$ ${rawPricePdf.replace('.', ',')}` : 'R$ 9,90';
    } else {
      const rawPriceComplete = this.configService.get<string>('BILLING_OFFER_COMPLETE_PRICE_BRL') || this.configService.get<string>('BILLING_MICRO_SAAS_PRICE');
      price = rawPriceComplete ? `R$ ${rawPriceComplete.replace('.', ',')}` : 'R$ 19,00';
    }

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
  lang?: string;
  offerCode?: string;
}
