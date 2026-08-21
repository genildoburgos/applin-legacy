import { Global, Module } from '@nestjs/common';
import { MonitoringService } from './monitoring.service';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { AiModule } from '../../infrastructure/ai/ai.module';

@Global()
@Module({
  imports: [DynamoDBModule, AiModule],
  providers: [MonitoringService],
  exports: [MonitoringService],
})
export class MonitoringModule {}
