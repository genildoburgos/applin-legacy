import { Global, Module } from '@nestjs/common';
import { MonitoringService } from './monitoring.service';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { AiModule } from '../../infrastructure/ai/ai.module';
import { MonitoringController } from './monitoring.controller';

@Global()
@Module({
  imports: [DynamoDBModule, AiModule],
  controllers: [MonitoringController],
  providers: [MonitoringService],
  exports: [MonitoringService],
})
export class MonitoringModule {}
