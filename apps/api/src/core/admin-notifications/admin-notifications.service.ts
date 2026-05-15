import { Injectable } from '@nestjs/common';
import { TelegramService } from '../../infrastructure/telegram/telegram.service';
import { TelegramStatusResponseDto } from './dto/telegram-status-response.dto';
import { TelegramTestResponseDto } from './dto/telegram-test-response.dto';

@Injectable()
export class AdminNotificationsService {
  constructor(private readonly telegramService: TelegramService) {}

  getTelegramStatus(): TelegramStatusResponseDto {
    return this.telegramService.getStatus();
  }

  async sendTelegramTest(): Promise<TelegramTestResponseDto> {
    return this.telegramService.sendTestMessage();
  }
}

