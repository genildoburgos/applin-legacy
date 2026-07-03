import { Injectable, InternalServerErrorException, Logger, Optional } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SESClient, SendEmailCommand, SendRawEmailCommand, SESClientConfig } from '@aws-sdk/client-ses';
import { MonitoringService } from '../../core/monitoring/monitoring.service';
import { EmailCampaignType } from '../../core/email-campaigns/entities/email-campaign-record.entity';
import { generateUnsubscribeToken } from '../../core/email-campaigns/unsubscribe-token.util';
import {
  buildPaywallRecoverySubject,
  buildPaywallRecoveryHtml,
  buildPaywallRecoveryText,
} from './templates/recovery.templates';

export interface SendMailInput {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  /** Tipo do e-mail para tracking de métricas (ex: 'order_created', 'micro_saas_delivery') */
  type?: string;
  headers?: Record<string, string>;
  idempotencyKey?: string;
}

export interface MicroSaasDeliveryInput {
  to: string;
  resumeDownloadUrl: string;
  docxDownloadUrl?: string;
  jobDescription?: string;
  atsReport?: {
    alignmentScore: number;
    strengths: string[];
    attentionPoints: string[];
    improvements: { title: string; description: string }[];
    recommendations: string[];
  };
}

export interface OrderCreatedEmailInput {
  to: string;
  orderId: string;
  orderPageUrl: string;
  paymentUrl: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly sesClient: SESClient;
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
    const configuredFrom = this.configService.get<string>('MAIL_FROM')?.trim();
    const nodeEnv = this.configService.get<string>('NODE_ENV')?.trim();

    if (!configuredFrom && nodeEnv === 'production') {
      throw new InternalServerErrorException(
        'MAIL_FROM is required in production',
      );
    }

    this.from = configuredFrom || 'onboarding@resend.dev';
  }

  private buildRawEmail(input: SendMailInput): string {
    const boundary = `----=_Part_${Date.now()}_${Math.random().toString(36).substring(2)}`;
    const toHeader = Array.isArray(input.to) ? input.to.join(', ') : input.to;
    const headersList: string[] = [];

    headersList.push(`From: ${this.from}`);
    headersList.push(`To: ${toHeader}`);
    headersList.push(`Subject: =?UTF-8?B?${Buffer.from(input.subject).toString('base64')}?=`);
    headersList.push('MIME-Version: 1.0');

    if (input.headers) {
      for (const [key, value] of Object.entries(input.headers)) {
        headersList.push(`${key}: ${value}`);
      }
    }

    headersList.push(`Content-Type: multipart/alternative; boundary="${boundary}"`);
    headersList.push('');

    const bodyParts: string[] = [];

    if (input.text) {
      bodyParts.push(`--${boundary}`);
      bodyParts.push('Content-Type: text/plain; charset=UTF-8');
      bodyParts.push('Content-Transfer-Encoding: base64');
      bodyParts.push('');
      bodyParts.push(Buffer.from(input.text).toString('base64'));
    }

    bodyParts.push(`--${boundary}`);
    bodyParts.push('Content-Type: text/html; charset=UTF-8');
    bodyParts.push('Content-Transfer-Encoding: base64');
    bodyParts.push('');
    bodyParts.push(Buffer.from(input.html).toString('base64'));

    bodyParts.push(`--${boundary}--`);

    return [...headersList, ...bodyParts].join('\r\n');
  }

  async sendEmail(input: SendMailInput): Promise<void> {
    const emailType = input.type || 'unknown';
    try {
      if (input.headers && Object.keys(input.headers).length > 0) {
        const rawMessage = this.buildRawEmail(input);
        const command = new SendRawEmailCommand({
          RawMessage: {
            Data: Buffer.from(rawMessage),
          },
        });
        await this.sesClient.send(command);
      } else {
        const command = new SendEmailCommand({
          Source: this.from,
          Destination: {
            ToAddresses: Array.isArray(input.to) ? input.to : [input.to],
          },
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
    const textParts = [
      'Olá! Seu pagamento foi confirmado.',
      `Baixe seu currículo em PDF: ${input.resumeDownloadUrl}`,
    ];
    if (input.docxDownloadUrl) {
      textParts.push(`Baixe seu currículo em Word (DOCX): ${input.docxDownloadUrl}`);
    }
    if (input.atsReport) {
      textParts.push(`Score ATS de alinhamento: ${input.atsReport.alignmentScore}%`);
    }

    await this.sendEmail({
      to: input.to,
      subject: 'Seu currículo otimizado chegou! - Applin',
      type: 'micro_saas_delivery',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6;">
          <h2 style="color: #d99a00; border-bottom: 2px solid #edf2f7; padding-bottom: 10px; font-size: 22px;">Seu currículo otimizado chegou!</h2>
          <p style="font-size: 16px;">Olá!</p>
          <p style="font-size: 15px;">Seu pagamento foi confirmado com sucesso. Seus arquivos de alta performance estão prontos para download:</p>

          <div style="margin: 24px 0;">
            <a href="${input.resumeDownloadUrl}" style="display: inline-block; text-align: center; padding: 12px 24px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; margin-right: 10px; margin-bottom: 10px;">
              Baixar Currículo em PDF
            </a>
            ${input.docxDownloadUrl ? `
            <a href="${input.docxDownloadUrl}" style="display: inline-block; text-align: center; padding: 12px 24px; background-color: #4a5568; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; margin-bottom: 10px;">
              Baixar Versão DOCX (Word)
            </a>
            ` : ''}
          </div>

          <p style="font-size: 12px; color: #718096; margin-bottom: 24px;">Os links acima expiram em 7 dias por motivos de segurança.</p>

          ${input.jobDescription ? `
          <div style="background-color: #fffaf0; border: 1px solid #feebc8; border-radius: 8px; padding: 16px; margin: 24px 0;">
            <p style="font-size: 14px; margin-top: 0; margin-bottom: 8px;"><strong>Este currículo foi otimizado com base na vaga enviada por você:</strong></p>
            <p style="font-size: 13px; color: #4a5568; font-style: italic; margin: 0;">
              "${input.jobDescription.length > 500 ? input.jobDescription.substring(0, 500) + '...' : input.jobDescription}"
            </p>
          </div>
          ` : ''}

          ${input.atsReport ? `
          <div style="background-color: #f7fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 24px 0;">
            <h3 style="margin-top: 0; color: #2d3748; font-size: 18px; border-bottom: 1px solid #edf2f7; padding-bottom: 8px;">
              Relatório de Compatibilidade (ATS Score)
            </h3>

            <div style="margin: 16px 0;">
              <div style="font-size: 32px; font-weight: bold; color: ${input.atsReport.alignmentScore >= 70 ? '#48bb78' : input.atsReport.alignmentScore >= 50 ? '#ecc94b' : '#f56565'}; margin-right: 12px; display: inline-block;">
                ${input.atsReport.alignmentScore}%
              </div>
              <div style="font-weight: bold; color: #4a5568; display: inline-block; vertical-align: middle; margin-left: 8px;">
                Score de Alinhamento
              </div>
            </div>

            ${input.atsReport.strengths && input.atsReport.strengths.length > 0 ? `
            <div style="margin-bottom: 16px;">
              <h4 style="margin: 0 0 6px 0; color: #2f855a; font-size: 14px;">- Pontos Fortes:</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #4a5568;">
                ${input.atsReport.strengths.map(s => `<li style="margin-bottom: 4px;">${s}</li>`).join('')}
              </ul>
            </div>
            ` : ''}

            ${input.atsReport.attentionPoints && input.atsReport.attentionPoints.length > 0 ? `
            <div style="margin-bottom: 16px;">
              <h4 style="margin: 0 0 6px 0; color: #c05621; font-size: 14px;">- Pontos de Atenção:</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #4a5568;">
                ${input.atsReport.attentionPoints.map(p => `<li style="margin-bottom: 4px;">${p}</li>`).join('')}
              </ul>
            </div>
            ` : ''}

            ${input.atsReport.improvements && input.atsReport.improvements.length > 0 ? `
            <div style="margin-bottom: 16px;">
              <h4 style="margin: 0 0 6px 0; color: #2b6cb0; font-size: 14px;">- Melhorias Recomendadas:</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #4a5568;">
                ${input.atsReport.improvements.map(imp => `<li style="margin-bottom: 6px;"><strong>${imp.title}:</strong> ${imp.description}</li>`).join('')}
              </ul>
            </div>
            ` : ''}

            ${input.atsReport.recommendations && input.atsReport.recommendations.length > 0 ? `
            <div>
              <h4 style="margin: 0 0 6px 0; color: #4a5568; font-size: 14px;">- Recomendações:</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #4a5568;">
                ${input.atsReport.recommendations.map(r => `<li style="margin-bottom: 4px;">${r}</li>`).join('')}
              </ul>
            </div>
            ` : ''}
          </div>
          ` : ''}

          <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 24px 0;">
          <div style="text-align: center; margin: 32px 0;">
            <a href="https://applin.com.br/canvas" style="display: inline-block; text-align: center; padding: 12px 24px; background-color: #f7fafc; color: #d99a00; border: 1px solid #e2e8f0; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px;">
              Candidatando para outra vaga? Gere uma nova versão otimizada →
            </a>
          </div>
          <p style="font-size: 13px; color: #718096;">Se precisar de ajuda ou de um reembolso (garantia de 7 dias), responda a este e-mail.</p>
        </div>
      `,
      text: textParts.join('\n'),
    });
  }

  async sendOrderCreatedEmail(input: OrderCreatedEmailInput): Promise<void> {
    await this.sendEmail({
      to: input.to,
      type: 'order_created',
      subject: 'Seu pedido foi criado — acesse aqui para baixar',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6;">
          <h2 style="color: #2d3748; font-size: 20px; margin-bottom: 16px;">Seu pedido foi criado</h2>
          <p style="font-size: 15px; margin-bottom: 24px;">
            Seu currículo otimizado está quase pronto. Após o pagamento, seus arquivos serão liberados automaticamente na página abaixo.
          </p>

          <div style="margin: 24px 0; text-align: center;">
            <a href="${input.orderPageUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; margin-bottom: 12px;">
              Acessar minha página de download
            </a>
          </div>

          <div style="margin: 16px 0; text-align: center;">
            <a href="${input.paymentUrl}" style="display: inline-block; text-align: center; padding: 12px 24px; background-color: #4a5568; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 14px;">
              Ir para o pagamento
            </a>
          </div>

          <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 28px 0;">
          <p style="font-size: 14px; color: #718096;">
            Após pagar, volte à sua página de download — seus arquivos serão liberados automaticamente. Não é necessário entrar em contato.
          </p>
          <p style="font-size: 12px; color: #a0aec0; margin-top: 16px;">
            Pedido: ${input.orderId}
          </p>
        </div>
      `,
      text:
        'Seu pedido foi criado.\n\n' +
        `Acesse sua página de download: ${input.orderPageUrl}\n\n` +
        `Ir para o pagamento: ${input.paymentUrl}\n\n` +
        'Após pagar, volte à sua página de download — seus arquivos serão liberados automaticamente. Não é necessário entrar em contato.',
    });
  }

  async sendLeadCaptureEmail(input: { to: string; downloadUrl: string; canvasUrl: string }): Promise<void> {
    await this.sendEmail({
      to: input.to,
      type: 'lead_capture_template',
      subject: 'Seu Template de Currículo ATS-Friendly chegou',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6;">
          <h2 style="color: #2d3748; font-size: 20px; margin-bottom: 16px;">Aqui está o modelo limpo e estruturado que os robôs de recrutamento adoram</h2>
          <p style="font-size: 15px; margin-bottom: 24px;">
            Baixe o seu template em DOCX clicando no botão abaixo:
          </p>
          <div style="margin: 24px 0; text-align: center;">
            <a href="${input.downloadUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #4a5568; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; margin-bottom: 12px;">
              Baixar Template (DOCX)
            </a>
          </div>
          <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 28px 0;">
          <p style="font-size: 15px; margin-bottom: 12px; color: #d99a00; font-weight: bold;">
            Dica de Ouro:
          </p>
          <p style="font-size: 15px; margin-bottom: 24px;">
            Não envie o mesmo currículo genérico para todas as empresas. O algoritmo do RH cruza o seu texto com os requisitos da vaga.<br/><br/>
            Se você quiser uma vantagem injusta, a <strong>Applin</strong> usa a mesma tecnologia de IA dos recrutadores para reescrever o seu currículo e injetar as palavras-chave da vaga que você quer, aumentando seu match instantaneamente.
          </p>
          <div style="margin: 24px 0; text-align: center;">
            <a href="${input.canvasUrl}" style="display: inline-block; text-align: center; padding: 14px 28px; background-color: #d99a00; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 15px; margin-bottom: 12px;">
              Adaptar meu currículo para uma vaga agora
            </a>
          </div>
        </div>
      `,
      text:
        'Aqui está o modelo limpo e estruturado que os robôs de recrutamento adoram:\n\n' +
        `Baixar Template (DOCX): ${input.downloadUrl}\n\n` +
        'Dica de Ouro:\nNão envie o mesmo currículo genérico para todas as empresas. O algoritmo do RH cruza o seu texto com os requisitos da vaga.\n\n' +
        'Se você quiser uma vantagem injusta, a Applin usa a mesma tecnologia de IA dos recrutadores para reescrever o seu currículo e injetar as palavras-chave da vaga que você quer, aumentando seu match instantaneamente.\n\n' +
        `Adaptar meu currículo para uma vaga agora: ${input.canvasUrl}`,
    });
  }

  async sendPaywallRecoveryEmail(input: PaywallRecoveryEmailInput): Promise<void> {
    const campaignType = input.type || 'paywall_recovery_1';
    const subject = buildPaywallRecoverySubject(campaignType);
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
      }),
      text: buildPaywallRecoveryText({
        ...input,
        checkoutUrl,
        type: campaignType,
        campaignId: input.id,
        frontendUrl,
        price,
        unsubscribeUrl,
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
}

