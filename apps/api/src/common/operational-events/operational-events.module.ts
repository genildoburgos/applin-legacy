import { Global, Module } from '@nestjs/common';
import { TelegramModule } from '../../infrastructure/telegram/telegram.module';
import { OperationalEventsService } from './operational-events.service';

@Global()
@Module({
  imports: [TelegramModule],
  providers: [OperationalEventsService],
  exports: [OperationalEventsService],
})
export class OperationalEventsModule {}
