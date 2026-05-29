import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

export interface SendMailInput {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

export interface EmailConfirmationTemplateInput {
  to: string;
  code: string;
  nome?: string;
  expiresInMinutes: number;
}

export interface WelcomeTemplateInput {
  to: string;
  nome?: string;
}

export interface PaymentSuccessTemplateInput {
  to: string;
  nome?: string;
  creditsAdded: number;
}

export interface FollowUpTemplateInput {
  to: string;
  nome?: string;
  link: string;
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

  async sendEmailConfirmationCode(
    input: EmailConfirmationTemplateInput,
  ): Promise<void> {
    const safeName = input.nome?.trim();
    const greeting = safeName ? `Olá, ${safeName}.` : 'Olá.';
    const validityText = `${input.expiresInMinutes} minuto${input.expiresInMinutes > 1 ? 's' : ''}`;

    await this.sendEmail({
      to: input.to,
      subject: 'Confirme seu e-mail para ativar sua conta na Applin',
      html: `
        <p>${greeting}</p>
        <p>Seu código de confirmação é:</p>
        <p style="font-size: 32px; letter-spacing: 8px; font-weight: 700; margin: 12px 0;">
          ${input.code}
        </p>
        <p>Esse código expira em ${validityText}.</p>
        <p>Se você não solicitou este cadastro, ignore esta mensagem.</p>
      `,
      text:
        `${greeting} ` +
        `Seu código de confirmação é ${input.code}. ` +
        `Esse código expira em ${validityText}. ` +
        'Se você não solicitou este cadastro, ignore esta mensagem.',
    });
  }

  async sendWelcomeEmail(input: WelcomeTemplateInput): Promise<void> {
    const safeName = input.nome?.trim();
    const greeting = safeName ? `Olá, ${safeName}.` : 'Olá.';

    await this.sendEmail({
      to: input.to,
      subject: 'Bem-vindo(a) à Applin: seu crédito gratuito já está ativo',
      html: `
        <p>${greeting}</p>
        <p>Seu e-mail foi confirmado e sua conta Applin está pronta para uso.</p>
        <p><strong>Você recebeu 1 crédito gratuito de boas-vindas, válido por 7 dias.</strong></p>
        <p>Como funciona: <strong>1 crédito = 1 currículo otimizado</strong> para uma vaga específica.</p>
        <p>Dica: use esse crédito na vaga que você mais quer disputar e veja a diferença no posicionamento do seu currículo.</p>
        <p>Se tiver qualquer dúvida ou o PDF não sair como esperado, responda a este e-mail ou entre em contato em (+55 87 9656-1296 - Genildo Burgos) que eu te ajudo pessoalmente.</p>
      `,
      text:
        `${greeting} ` +
        'Seu e-mail foi confirmado e sua conta Applin está pronta para uso. ' +
        'Você recebeu 1 crédito gratuito de boas-vindas, válido por 7 dias. ' +
        'Como funciona: 1 crédito = 1 currículo otimizado para uma vaga específica. ' +
        'Use esse crédito na vaga que você mais quer disputar e veja a diferença. ' +
        'Se tiver qualquer dúvida ou o PDF não sair como esperado, responda a este e-mail ou entre em contato em (+55 87 9656-1296 - Genildo Burgos) que eu te ajudo pessoalmente.',
    });
  }

  async sendPaymentSuccessEmail(input: PaymentSuccessTemplateInput): Promise<void> {
    const safeName = input.nome?.trim();
    const greeting = safeName ? `Olá, ${safeName}.` : 'Olá.';
    const creditText = input.creditsAdded === 1 ? '1 crédito foi adicionado' : `${input.creditsAdded} créditos foram adicionados`;

    await this.sendEmail({
      to: input.to,
      subject: 'Pagamento confirmado! Seus créditos Applin estão disponíveis',
      html: `
        <p>${greeting}</p>
        <p>Recebemos a confirmação do seu pagamento com sucesso.</p>
        <p><strong>${creditText}</strong> à sua conta e já estão prontos para uso.</p>
        <p>Acesse o painel da Applin e gere agora mesmo currículos otimizados para se destacar nas suas vagas!</p>
        <p>Obrigado por confiar em nossa plataforma.</p>
        <p>Se tiver qualquer dúvida ou o PDF não sair como esperado, responda a este e-mail ou entre em contato em (+55 87 9656-1296 - Genildo Burgos) que eu te ajudo pessoalmente.</p>
      `,
      text:
        `${greeting} ` +
        'Recebemos a confirmação do seu pagamento com sucesso. ' +
        `${creditText} à sua conta e já estão prontos para uso. ` +
        'Acesse o painel da Applin e gere agora mesmo currículos otimizados para se destacar nas suas vagas! ' +
        'Se tiver qualquer dúvida ou o PDF não sair como esperado, responda a este e-mail ou entre em contato em (+55 87 9656-1296 - Genildo Burgos) que eu te ajudo pessoalmente.',
    });
  }

  async sendFollowUpEmail(input: FollowUpTemplateInput): Promise<void> {
    const safeName = input.nome?.trim();
    const greeting = safeName ? `Olá, ${safeName}.` : 'Olá.';

    await this.sendEmail({
      to: input.to,
      subject: 'O seu currículo te ajudou? - Applin',
      html: `
        <p>${greeting}</p>
        <p>Vi que você gerou um currículo recentemente na Applin.</p>
        <p>O currículo te ajudou na sua candidatura?</p>
        <p>Se precisar adaptar para outra vaga, você pode adquirir novos créditos aqui: <a href="${input.link}">Comprar Créditos</a></p>
        <p>Qualquer dúvida, responda a este e-mail ou entre em contato em (+55 87 9656-1296 - Genildo Burgos) que eu te ajudo pessoalmente.</p>
      `,
      text:
        `${greeting}\n\n` +
        'Vi que você gerou um currículo recentemente na Applin.\n' +
        'O currículo te ajudou na sua candidatura?\n\n' +
        `Se precisar adaptar para outra vaga, você pode adquirir novos créditos acessando: ${input.link}\n\n` +
        'Qualquer dúvida, responda a este e-mail ou entre em contato em (+55 87 9656-1296 - Genildo Burgos) que eu te ajudo pessoalmente.',
    });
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
      subject: 'Seu currículo otimizado chegou! 🚀 - Applin',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #2d3748; line-height: 1.6;">
          <h2 style="color: #d99a00; border-bottom: 2px solid #edf2f7; padding-bottom: 10px; font-size: 22px;">Seu currículo otimizado chegou! 🚀</h2>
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
              <h4 style="margin: 0 0 6px 0; color: #2f855a; font-size: 14px;">✓ Pontos Fortes:</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #4a5568;">
                ${input.atsReport.strengths.map(s => `<li style="margin-bottom: 4px;">${s}</li>`).join('')}
              </ul>
            </div>
            ` : ''}
            
            ${input.atsReport.attentionPoints && input.atsReport.attentionPoints.length > 0 ? `
            <div style="margin-bottom: 16px;">
              <h4 style="margin: 0 0 6px 0; color: #c05621; font-size: 14px;">⚠ Pontos de Atenção:</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #4a5568;">
                ${input.atsReport.attentionPoints.map(p => `<li style="margin-bottom: 4px;">${p}</li>`).join('')}
              </ul>
            </div>
            ` : ''}
            
            ${input.atsReport.improvements && input.atsReport.improvements.length > 0 ? `
            <div style="margin-bottom: 16px;">
              <h4 style="margin: 0 0 6px 0; color: #2b6cb0; font-size: 14px;">⚙ Melhorias Recomendadas:</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #4a5568;">
                ${input.atsReport.improvements.map(imp => `<li style="margin-bottom: 6px;"><strong>${imp.title}:</strong> ${imp.description}</li>`).join('')}
              </ul>
            </div>
            ` : ''}
            
            ${input.atsReport.recommendations && input.atsReport.recommendations.length > 0 ? `
            <div>
              <h4 style="margin: 0 0 6px 0; color: #4a5568; font-size: 14px;">💡 Recomendações:</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #4a5568;">
                ${input.atsReport.recommendations.map(r => `<li style="margin-bottom: 4px;">${r}</li>`).join('')}
              </ul>
            </div>
            ` : ''}
          </div>
          ` : ''}
          
          <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 24px 0;">
          <p style="font-size: 13px; color: #718096;">Se precisar de ajuda ou de um reembolso (garantia de 7 dias), responda a este e-mail.</p>
        </div>
      `,
      text: textParts.join('\n'),
    });
  }

  async sendOrderCreatedEmail(input: OrderCreatedEmailInput): Promise<void> {
    await this.sendEmail({
      to: input.to,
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
}

