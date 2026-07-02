import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { MailModule } from '../../infrastructure/mail/mail.module';
import { AuthModule } from '../auth/auth.module';
import { ResumesModule } from '../resumes/resumes.module';
import { EmailCampaignsService } from './email-campaigns.service';
import { EmailCampaignsScheduler } from './email-campaigns.scheduler';
import { RecoveryEmailEnricher } from './recovery-email-enricher/recovery-email-enricher.service';
import { AdminEmailCampaignsController } from './admin-email-campaigns.controller';
import { EmailCampaignsController } from './email-campaigns.controller';

@Module({
  imports: [
    DynamoDBModule,
    MailModule,
    ConfigModule,
    AuthModule,
    forwardRef(() => ResumesModule),
  ],
  providers: [EmailCampaignsService, EmailCampaignsScheduler, RecoveryEmailEnricher],
  controllers: [AdminEmailCampaignsController, EmailCampaignsController],
  exports: [EmailCampaignsService],
})
export class EmailCampaignsModule {}
