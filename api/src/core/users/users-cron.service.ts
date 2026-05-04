import { Injectable, Logger, Inject } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DynamoDBDocumentClient, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { MailService } from '../../infrastructure/mail/mail.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UsersCronService {
  private readonly logger = new Logger(UsersCronService.name);
  private readonly tableName = process.env.TABLE_USERS ?? 'Users';

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly mailService: MailService,
    private readonly configService: ConfigService,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async handleFollowUpEmails() {
    this.logger.log('Running 24h follow-up email check...');
    
    // Calculate 24h and 48h ago to bound the search
    const now = new Date();
    const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const fortyEightHoursAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

    try {
      const result = await this.dynamoClient.send(
        new ScanCommand({
          TableName: this.tableName,
          FilterExpression: 'attribute_exists(lastResumeAt) AND lastResumeAt <= :tfha AND lastResumeAt >= :feha AND (attribute_not_exists(followUpEmailSent) OR followUpEmailSent = :false)',
          ExpressionAttributeValues: {
            ':tfha': twentyFourHoursAgo.toISOString(),
            ':feha': fortyEightHoursAgo.toISOString(),
            ':false': false,
          },
        })
      );

      const usersToFollowUp = result.Items ?? [];
      
      if (usersToFollowUp.length > 0) {
        this.logger.log(`Found ${usersToFollowUp.length} users to send follow-up emails.`);
      }

      const frontendUrl = this.configService.get<string>('FRONTEND_URL') || 'https://app.applin.com.br';
      const purchaseLink = `${frontendUrl.replace(/\/$/, '')}/app?state=PAYWALL`;

      for (const user of usersToFollowUp) {
        try {
          if (!user.email) continue;

          await this.mailService.sendFollowUpEmail({
            to: user.email,
            nome: user.nome,
            link: purchaseLink,
          });

          // Mark as sent
          await this.dynamoClient.send(
            new UpdateCommand({
              TableName: this.tableName,
              Key: { id: user.id },
              UpdateExpression: 'SET followUpEmailSent = :true',
              ExpressionAttributeValues: {
                ':true': true,
              },
            })
          );
          
          this.logger.log(`Follow-up email sent successfully to ${user.id}`);
        } catch (error) {
          this.logger.error(`Failed to send follow-up to user ${user.id}`, error);
        }
      }
    } catch (error) {
      this.logger.error('Failed to run follow-up email cron job', error);
    }
  }
}
