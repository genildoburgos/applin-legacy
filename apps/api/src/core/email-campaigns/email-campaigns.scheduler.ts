import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { EmailCampaignsService } from './email-campaigns.service';

@Injectable()
export class EmailCampaignsScheduler {
  private readonly logger = new Logger(EmailCampaignsScheduler.name);

  constructor(
    private readonly emailCampaignsService: EmailCampaignsService,
  ) {}

  // A cada 15 minutos
  @Cron('*/15 * * * *')
  async handleRecoveryCron(): Promise<void> {
    if (process.env.EMAIL_RECOVERY_ENABLED !== 'true') return;
    try {
      const result = await this.emailCampaignsService.processDueEmails();
      if (result.processed > 0) {
        this.logger.log(JSON.stringify({ event: 'EMAIL_RECOVERY_CRON_RUN', ...result }));
      }
    } catch (err) {
      this.logger.error(JSON.stringify({
        event: 'EMAIL_RECOVERY_CRON_FAILED',
        error: err instanceof Error ? err.message : 'unknown',
      }));
    }
  }
}
