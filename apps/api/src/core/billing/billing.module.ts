import { Module } from '@nestjs/common';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { MailModule } from '../../infrastructure/mail/mail.module';
import { RendererModule } from '../../infrastructure/renderer/renderer.module';
import { ResumesModule } from '../resumes/resumes.module';
import { AuthModule } from '../auth/auth.module';
import { EmailCampaignsModule } from '../email-campaigns/email-campaigns.module';
import { BillingController } from './billing.controller';
import { AdminTransactionsController } from './admin-transactions.controller';
import { AdminAcquisitionController } from './admin-acquisition.controller';
import { AcquisitionService } from './acquisition.service';
import { BillingService } from './billing.service';
import { StripeService } from './stripe.service';
import { KitsModule } from '../kits/kits.module';

@Module({
  imports: [DynamoDBModule, MailModule, RendererModule, ResumesModule, AuthModule, EmailCampaignsModule, KitsModule],
  controllers: [BillingController, AdminTransactionsController, AdminAcquisitionController],
  providers: [BillingService, StripeService, AcquisitionService],
  exports: [BillingService, StripeService],
})
export class BillingModule {}
