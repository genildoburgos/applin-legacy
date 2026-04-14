import { Module } from '@nestjs/common';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

@Module({
  imports: [DynamoDBModule],
  controllers: [HealthController],
  providers: [HealthService],
})
export class HealthModule {}
