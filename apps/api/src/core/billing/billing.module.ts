import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { MailModule } from '../../infrastructure/mail/mail.module';
import { RendererModule } from '../../infrastructure/renderer/renderer.module';
import { ResumesModule } from '../resumes/resumes.module';
import { BillingController } from './billing.controller';
import { BillingService } from './billing.service';

@Module({
  imports: [AuthModule, DynamoDBModule, MailModule, RendererModule, ResumesModule],
  controllers: [BillingController],
  providers: [BillingService],
  exports: [BillingService],
})
export class BillingModule {}

