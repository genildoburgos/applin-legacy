import { Injectable } from '@nestjs/common';
import { MailService } from '../../infrastructure/mail/mail.service';
import type { AppAuthDeliveryPort } from './ports/app-auth-delivery.port';

@Injectable()
export class AppAuthMailDelivery implements AppAuthDeliveryPort {
  constructor(private readonly mailService: MailService) {}

  async deliverChallenge(input: { email: string; code: string; expiresInMinutes: number }): Promise<void> {
    await this.mailService.sendAppAuthChallengeEmail(input);
  }
}
