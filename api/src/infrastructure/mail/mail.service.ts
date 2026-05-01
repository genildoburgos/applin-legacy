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
}
