import { Global, Module } from '@nestjs/common';
import { OperationalEventsService } from './operational-events.service';

@Global()
@Module({
  imports: [],
  providers: [OperationalEventsService],
  exports: [OperationalEventsService],
})
export class OperationalEventsModule {}
