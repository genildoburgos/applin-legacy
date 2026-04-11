import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { UsersModule } from '../users/users.module';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';

@Module({
  imports: [AuthModule, DynamoDBModule, UsersModule],
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
export class BillingModule {}
