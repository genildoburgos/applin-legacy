import { Injectable } from '@nestjs/common';
import { MailService } from '../../infrastructure/mail/mail.service';
import type { AppAuthDeliveryPort } from './ports/app-auth-delivery.port';

@Injectable()
export class AppAuthMailDelivery implements AppAuthDeliveryPort {
  constructor(private readonly mailService: MailService) {}

  async deliverChallenge(input: { email: string; code: string; expiresInMinutes: number }): Promise<void> {
    await this.mailService.sendEmail({
      to: input.email,
      subject: 'Seu código de acesso ao Applin',
      text: `Seu código de acesso é ${input.code}. Ele expira em ${input.expiresInMinutes} minutos.`,
      html: `<p>Seu código de acesso é <strong>${input.code}</strong>.</p><p>Ele expira em ${input.expiresInMinutes} minutos.</p>`,
      type: 'app_auth_challenge',
    });
  }
}
