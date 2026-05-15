import { Injectable } from '@nestjs/common';
import { TelegramService } from '../../infrastructure/telegram/telegram.service';
import { TelegramStatusResponseDto } from './dto/telegram-status-response.dto';
import { TelegramTestResponseDto } from './dto/telegram-test-response.dto';
import { OperationalEventsService } from '../../common/operational-events/operational-events.service';
import { RecentOperationalEventResponseDto } from './dto/recent-operational-event-response.dto';

@Injectable()
export class AdminNotificationsService {
  constructor(
    private readonly telegramService: TelegramService,
    private readonly operationalEventsService: OperationalEventsService,
  ) {}

  getTelegramStatus(): TelegramStatusResponseDto {
    return this.telegramService.getStatus();
  }

  async sendTelegramTest(): Promise<TelegramTestResponseDto> {
    return this.telegramService.sendTestMessage();
  }

  getRecentOperationalEvents(): RecentOperationalEventResponseDto[] {
    return this.operationalEventsService.getRecent();
  }
}

