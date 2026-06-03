import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { MailModule } from '../../infrastructure/mail/mail.module';
import { AuthModule } from '../auth/auth.module';
import { EmailCampaignsService } from './email-campaigns.service';
import { EmailCampaignsScheduler } from './email-campaigns.scheduler';
import { AdminEmailCampaignsController } from './admin-email-campaigns.controller';
import { EmailCampaignsController } from './email-campaigns.controller';

@Module({
  imports: [
    DynamoDBModule,
    MailModule,
    ConfigModule,
    AuthModule,
  ],
  providers: [EmailCampaignsService, EmailCampaignsScheduler],
  controllers: [AdminEmailCampaignsController, EmailCampaignsController],
  exports: [EmailCampaignsService],
})
export class EmailCampaignsModule {}
