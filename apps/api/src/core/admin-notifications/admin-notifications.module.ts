import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TelegramModule } from '../../infrastructure/telegram/telegram.module';
import { MailModule } from '../../infrastructure/mail/mail.module';
import { AdminNotificationsController } from './admin-notifications.controller';
import { AdminOperationalEventsController } from './admin-operational-events.controller';
import { AdminNotificationsService } from './admin-notifications.service';

@Module({
  imports: [AuthModule, TelegramModule, MailModule],
  controllers: [AdminNotificationsController, AdminOperationalEventsController],
  providers: [AdminNotificationsService],
})
export class AdminNotificationsModule {}
