import { Module } from '@nestjs/common';
import { FeedbackController } from './feedback.controller';
import { TelegramModule } from '../../infrastructure/telegram/telegram.module';

@Module({
  imports: [TelegramModule],
  controllers: [FeedbackController],
})
export class FeedbackModule {}
