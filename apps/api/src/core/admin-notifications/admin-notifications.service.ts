import { Injectable } from '@nestjs/common';
import { TelegramService } from '../../infrastructure/telegram/telegram.service';
import { TelegramStatusResponseDto } from './dto/telegram-status-response.dto';
import { TelegramTestResponseDto } from './dto/telegram-test-response.dto';
import { OperationalEventsService } from '../../common/operational-events/operational-events.service';
import { RecentOperationalEventResponseDto } from './dto/recent-operational-event-response.dto';
import { MailService } from '../../infrastructure/mail/mail.service';

@Injectable()
export class AdminNotificationsService {
  constructor(
    private readonly telegramService: TelegramService,
    private readonly operationalEventsService: OperationalEventsService,
    private readonly mailService: MailService,
  ) {}

  getTelegramStatus(): TelegramStatusResponseDto {
    return this.telegramService.getStatus();
  }

  async sendTelegramTest(): Promise<TelegramTestResponseDto> {
    return this.telegramService.sendTestMessage();
  }

  async sendEmailTest(email: string) {
    await this.mailService.sendEmail({
      to: email,
      subject: 'Applin - E-mail de Teste do Administrador',
      html: '<p>Este é um e-mail de teste enviado a partir do painel de administrador do Applin.</p>',
      text: 'Este é um e-mail de teste enviado a partir do painel de administrador do Applin.',
      type: 'admin_test',
    });

    return {
      success: true,
      message: `E-mail de teste enviado com sucesso para ${email}`,
    };
  }

  getRecentOperationalEvents(): RecentOperationalEventResponseDto[] {
    return this.operationalEventsService.getRecent();
  }
}

