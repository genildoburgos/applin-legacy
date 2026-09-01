import { Module } from '@nestjs/common';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { AwsModule } from '../../infrastructure/aws/s3/aws.module';
import { MailModule } from '../../infrastructure/mail/mail.module';
import { RendererModule } from '../../infrastructure/renderer/renderer.module';
import { ServicesModule } from '../services/services.module';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';

@Module({
  imports: [DynamoDBModule, AwsModule, MailModule, RendererModule, ServicesModule],
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
export class BillingModule {}
