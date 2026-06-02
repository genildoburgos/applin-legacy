import { Global, Module } from '@nestjs/common';
import { MonitoringController } from './monitoring.controller';
import { MonitoringService } from './monitoring.service';
import { AuthModule } from '../auth/auth.module';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';

@Global()
@Module({
  imports: [AuthModule, DynamoDBModule],
  controllers: [MonitoringController],
  providers: [MonitoringService],
  exports: [MonitoringService],
})
export class MonitoringModule {}
