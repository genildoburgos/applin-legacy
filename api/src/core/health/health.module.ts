import { Module } from '@nestjs/common';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { AiModule } from '../../infrastructure/ai/ai.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [DynamoDBModule, AiModule, AuthModule],
  controllers: [HealthController],
  providers: [HealthService],
})
export class HealthModule {}
