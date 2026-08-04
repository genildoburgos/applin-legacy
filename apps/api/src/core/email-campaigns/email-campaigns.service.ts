import { Injectable, Inject, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DynamoDBDocumentClient,
  PutCommand,
  QueryCommand,
  UpdateCommand,
  ScanCommand,
  GetCommand,
} from '@aws-sdk/lib-dynamodb';
import { NativeAttributeValue } from '@aws-sdk/util-dynamodb';
import { ConditionalCheckFailedException } from '@aws-sdk/client-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { SESv2Client, GetSuppressedDestinationCommand, SESv2ClientConfig } from '@aws-sdk/client-sesv2';
import { MailService } from '../../infrastructure/mail/mail.service';
import {
  EmailCampaignRecord,
  EmailCampaignCancelReason,
  EmailCampaignType,
} from './entities/email-campaign-record.entity';
import { generateUnsubscribeToken, verifyUnsubscribeToken } from './unsubscribe-token.util';
import { RecoveryEmailEnricher } from './recovery-email-enricher/recovery-email-enricher.service';

@Injectable()
export class EmailCampaignsService {
  private readonly logger = new Logger(EmailCampaignsService.name);
  private readonly tableName: string;
  private readonly instanceId = uuidv4();
  private readonly sesv2Client: SESv2Client;

  // Cache variables to prevent overloading during high-frequency admin dashboard polling
  private cachedStats: {
    scheduled: number;
    sent: number;
    cancelled: number;
    cancelledByPayment: number;
    failed: number;
  } | null = null;
  private lastStatsFetch = 0;
  private activeStatsPromise: Promise<{
    scheduled: number;
    sent: number;
    cancelled: number;
    cancelledByPayment: number;
    failed: number;
  }> | null = null;
  private static readonly STATS_CACHE_TTL = 30_000; // 30 seconds

  constructor(
    @Inject('DYNAMO_CLIENT')
    private readonly dynamoClient: DynamoDBDocumentClient,
    private readonly mailService: MailService,
    private readonly configService: ConfigService,
    private readonly recoveryEmailEnricher: RecoveryEmailEnricher,
  ) {
    this.tableName =
      this.configService.get<string>('TABLE_EMAIL_CAMPAIGNS') ??
      'applin-email-campaigns-dev';

    const region = this.configService.get<string>('AWS_REGION') || 'us-east-2';
    const accessKeyId = this.configService.get<string>('PROVIDER_ACCESS_KEY_ID');
    const secretAccessKey = this.configService.get<string>('PROVIDER_SECRET_ACCESS_KEY');

    const config: SESv2ClientConfig = { region };

    if (accessKeyId && secretAccessKey) {
      config.credentials = {
        accessKeyId,
        secretAccessKey,
      };
    }

    this.sesv2Client = new SESv2Client(config);
  }

  private isActiveCampaignStatus(status?: string): boolean {
    return status === 'SCHEDULED' || status === 'PROCESSING';
  }

  private async queryCampaignsByEmail(email: string): Promise<EmailCampaignRecord[]> {
    const items: EmailCampaignRecord[] = [];
    let lastEvaluatedKey: Record<string, unknown> | undefined;

    do {
      const result = await this.dynamoClient.send(
        new QueryCommand({
          TableName: this.tableName,
          IndexName: 'EmailIndex',
          KeyConditionExpression: 'email = :email',
          ExpressionAttributeValues: {
            ':email': email,
          },
          ExclusiveStartKey: lastEvaluatedKey,
        }),
      );

      items.push(...((result.Items as EmailCampaignRecord[] | undefined) ?? []));
      lastEvaluatedKey = result.LastEvaluatedKey as Record<string, unknown> | undefined;
    } while (lastEvaluatedKey);

    return items;
  }

  private async cancelCampaignRecord(
    item: EmailCampaignRecord,
    reason: EmailCampaignCancelReason,
    now: number,
  ): Promise<boolean> {
    if (!this.isActiveCampaignStatus(item.status)) {
      return false;
    }

    try {
      const ttl = Math.floor(now / 1000) + 7776000;
      await this.dynamoClient.send(
        new UpdateCommand({
          TableName: this.tableName,
          Key: { id: item.id },
          ConditionExpression: '#status = :scheduled OR #status = :processing',
          UpdateExpression:
            'SET #status = :cancelled, cancelReason = :reason, updatedAt = :updatedAt, #ttl = :ttl',
          ExpressionAttributeNames: {
            '#status': 'status',
            '#ttl': 'ttl',
          },
          ExpressionAttributeValues: {
            ':scheduled': 'SCHEDULED',
            ':processing': 'PROCESSING',
            ':cancelled': 'CANCELLED',
            ':reason': reason,
            ':updatedAt': now,
            ':ttl': ttl,
          },
        }),
      );

      return true;
    } catch (err) {
      if (!(err instanceof ConditionalCheckFailedException)) {
        this.logger.error(
          `Failed to cancel campaign ${item.id}: ${err instanceof Error ? err.message : 'unknown'}`,
        );
      }
      return false;
    }
  }

  private async isEmailSuppressed(email: string): Promise<boolean> {
    try {
      const command = new GetSuppressedDestinationCommand({
        EmailAddress: email,
      });

      const response = await this.sesv2Client.send(command);
      return !!response.SuppressedDestination;
    } catch (err: any) {
      if (err.name === 'NotFoundException') {
        return false;
      }
      this.logger.warn(`Error checking SES suppression for ${email}: ${err.message}`);
      return false;
    }
  }

  private async getCampaignById(id: string): Promise<EmailCampaignRecord | undefined> {
    const result = await this.dynamoClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );

    return result.Item as EmailCampaignRecord | undefined;
  }

  private async updateCampaignStatus(
    id: string,
    expectedStatus: 'SCHEDULED' | 'PROCESSING',
    nextStatus: 'PROCESSING' | 'SENT' | 'CANCELLED' | 'FAILED',
    now: number,
    extras: Record<string, unknown> = {},
    lockToken?: string,
  ): Promise<void> {
    const expressionNames: Record<string, string> = {
      '#status': 'status',
    };
    
    const expressionValues: Record<string, unknown> = {
      ':updatedAt': now,
    };

    const updateParts = ['#status = :nextStatus', 'updatedAt = :updatedAt'];
    expressionValues[':nextStatus'] = nextStatus;

    let removePart = '';
    let conditionExpression = '';

    if (nextStatus === 'PROCESSING') {
      const lockExpiresAt = now + 300000; // 5 minutos de lock
      updateParts.push('lockToken = :lockToken');
      updateParts.push('lockOwner = :lockOwner');
      updateParts.push('lockExpiresAt = :lockExpiresAt');
      
      expressionValues[':lockToken'] = lockToken ?? uuidv4();
      expressionValues[':lockOwner'] = this.instanceId;
      expressionValues[':lockExpiresAt'] = lockExpiresAt;

      conditionExpression = '(#status = :scheduled) OR (#status = :processing AND (attribute_not_exists(lockExpiresAt) OR lockExpiresAt < :now))';
      expressionValues[':scheduled'] = 'SCHEDULED';
      expressionValues[':processing'] = 'PROCESSING';
      expressionValues[':now'] = now;
    } else {
      removePart = ' REMOVE lockToken, lockOwner, lockExpiresAt';
      conditionExpression = '#status = :expectedStatus';
      expressionValues[':expectedStatus'] = expectedStatus;

      if (lockToken) {
        conditionExpression += ' AND lockToken = :expectedLockToken';
        expressionValues[':expectedLockToken'] = lockToken;
      }
    }

    if (extras.cancelReason !== undefined) {
      updateParts.push('cancelReason = :reason');
      expressionValues[':reason'] = extras.cancelReason;
    }
    if (extras.sentAt !== undefined) {
      updateParts.push('sentAt = :sentAt');
      expressionValues[':sentAt'] = extras.sentAt;
    }
    if (extras.errorMessage !== undefined) {
      updateParts.push('errorMessage = :errorMessage');
      expressionValues[':errorMessage'] = extras.errorMessage;
    }
    if (extras.interactedAt !== undefined) {
      updateParts.push('interactedAt = :interactedAt');
      expressionValues[':interactedAt'] = extras.interactedAt;
    }
    if (extras.interactionAnswer !== undefined) {
      updateParts.push('interactionAnswer = :interactionAnswer');
      expressionValues[':interactionAnswer'] = extras.interactionAnswer;
    }
    if (extras.interactionReason !== undefined) {
      updateParts.push('interactionReason = :interactionReason');
      expressionValues[':interactionReason'] = extras.interactionReason;
    }

    const updateExpression = `SET ${updateParts.join(', ')}${removePart}`;

    await this.dynamoClient.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { id },
        ConditionExpression: conditionExpression,
        UpdateExpression: updateExpression,
        ExpressionAttributeNames: expressionNames,
        ExpressionAttributeValues: expressionValues,
      }),
    );
  }

  private async queryCampaignsByIndex(
    status: 'SCHEDULED' | 'PROCESSING',
    now: number,
  ): Promise<EmailCampaignRecord[]> {
    const items: EmailCampaignRecord[] = [];
    let lastEvaluatedKey: Record<string, unknown> | undefined;

    do {
      const result = await this.dynamoClient.send(
        new QueryCommand({
          TableName: this.tableName,
          IndexName: 'StatusScheduledIndex',
          KeyConditionExpression: '#status = :statusVal AND scheduledFor <= :now',
          ExpressionAttributeNames: {
            '#status': 'status',
          },
          ExpressionAttributeValues: {
            ':statusVal': status,
            ':now': now,
          },
          ExclusiveStartKey: lastEvaluatedKey,
        }),
      );

      items.push(...((result.Items as EmailCampaignRecord[] | undefined) ?? []));
      lastEvaluatedKey = result.LastEvaluatedKey as Record<string, unknown> | undefined;
    } while (lastEvaluatedKey);

    return items;
  }

  /**
   * Schedule a new paywall recovery flow for the given email.
   */
  async schedulePaywallRecovery(input: {
    email: string;
    resumeId: string;
    publicEditToken?: string;
    consentGiven: boolean;
    candidateName?: string;
    lang?: string;
  }): Promise<void> {
    if (!input.consentGiven) {
      return;
    }

    const email = input.email.trim().toLowerCase();
    const now = Date.now();

    try {
      const campaigns = await this.queryCampaignsByEmail(email);
      for (const campaign of campaigns) {
        const cancelled = await this.cancelCampaignRecord(campaign, 'new_resume_generated', now);
        if (cancelled) {
          this.logger.log(
            JSON.stringify({
              event: 'PAYWALL_RECOVERY_CANCELLED',
              id: campaign.id,
              email: this.maskEmail(email),
              resumeId: campaign.resumeId,
              reason: 'new_resume_generated',
            }),
          );
        }
      }
    } catch (err) {
      this.logger.error(
        `Failed to load previous campaigns for ${email}: ${err instanceof Error ? err.message : 'unknown'}`,
      );
    }

    const delay1 = parseInt(
      this.configService.get<string>('EMAIL_RECOVERY_1_DELAY_MS') ?? '7200000',
      10,
    );
    const delay2 = parseInt(
      this.configService.get<string>('EMAIL_RECOVERY_2_DELAY_MS') ?? '86400000',
      10,
    );
    const delay3 = parseInt(
      this.configService.get<string>('EMAIL_RECOVERY_3_DELAY_MS') ?? '172800000',
      10,
    );
    const delay4 = parseInt(
      this.configService.get<string>('EMAIL_RECOVERY_4_DELAY_MS') ?? '259200000',
      10,
    );
    const delay5 = parseInt(
      this.configService.get<string>('EMAIL_RECOVERY_5_DELAY_MS') ?? '518400000',
      10,
    );

    const steps: { type: EmailCampaignType; delay: number }[] = [
      { type: 'paywall_recovery_1', delay: delay1 },
      { type: 'paywall_recovery_2', delay: delay2 },
      { type: 'paywall_recovery_3', delay: delay3 },
      { type: 'paywall_recovery_4', delay: delay4 },
      { type: 'paywall_recovery_5', delay: delay5 },
    ];

    for (const step of steps) {
      const scheduledFor = now + step.delay;
      const record: EmailCampaignRecord = {
        id: `camp_${uuidv4()}`,
        email,
        resumeId: input.resumeId,
        publicEditToken: input.publicEditToken,
        type: step.type,
        status: 'SCHEDULED',
        scheduledFor,
        consentGiven: true,
        candidateName: input.candidateName,
        lang: input.lang,
        createdAt: now,
        updatedAt: now,
      };

      await this.dynamoClient.send(
        new PutCommand({
          TableName: this.tableName,
          Item: record,
        }),
      );
    }
  }

  /**
   * Schedule the paid-customer follow-up flow after a confirmed purchase.
   */
  async schedulePaidCustomerFunnel(input: {
    email: string;
    resumeId: string;
    candidateName?: string;
    lang?: string;
  }): Promise<void> {
    const email = input.email.trim().toLowerCase();
    const now = Date.now();

    try {
      const campaigns = await this.queryCampaignsByEmail(email);
      for (const campaign of campaigns) {
        const cancelled = await this.cancelCampaignRecord(campaign, 'payment_approved', now);
        if (cancelled) {
          this.logger.log(
            JSON.stringify({
              event: 'PAID_CUSTOMER_FUNNEL_CANCELLED',
              id: campaign.id,
              email: this.maskEmail(email),
              resumeId: campaign.resumeId,
              reason: 'payment_approved',
            }),
          );
        }
      }
    } catch (err) {
      this.logger.error(
        `Failed to load previous campaigns for ${email}: ${err instanceof Error ? err.message : 'unknown'}`,
      );
    }

    const delayUsage = parseInt(
      this.configService.get<string>('EMAIL_PAID_USAGE_DELAY_MS') ?? '7200000',
      10,
    );
    const delayFeedback = parseInt(
      this.configService.get<string>('EMAIL_PAID_FEEDBACK_DELAY_MS') ?? '432000000',
      10,
    );
    const delayTestimonial = parseInt(
      this.configService.get<string>('EMAIL_PAID_TESTIMONIAL_DELAY_MS') ?? '1209600000',
      10,
    );
    const delayRepurchase = parseInt(
      this.configService.get<string>('EMAIL_PAID_REPURCHASE_DELAY_MS') ?? '864000000',
      10,
    );
    const delayReactivation = parseInt(
      this.configService.get<string>('EMAIL_PAID_REACTIVATION_DELAY_MS') ?? '2592000000',
      10,
    );

    const steps: { type: EmailCampaignType; delay: number }[] = [
      { type: 'paid_customer_usage_check', delay: delayUsage },
      { type: 'paid_customer_feedback', delay: delayFeedback },
      { type: 'paid_customer_repurchase_soft', delay: delayRepurchase },
      { type: 'paid_customer_testimonial_request', delay: delayTestimonial },
      { type: 'paid_customer_reactivation', delay: delayReactivation },
    ];

    for (const step of steps) {
      const scheduledFor = now + step.delay;
      const record: EmailCampaignRecord = {
        id: `camp_${uuidv4()}`,
        email,
        resumeId: input.resumeId,
        type: step.type,
        status: 'SCHEDULED',
        scheduledFor,
        consentGiven: true,
        candidateName: input.candidateName,
        lang: input.lang,
        createdAt: now,
        updatedAt: now,
      };

      await this.dynamoClient.send(
        new PutCommand({
          TableName: this.tableName,
          Item: record,
        }),
      );
    }
  }

  /**
   * Cancel any active campaigns associated with a specific resume.
   */
  async cancelByResumeId(
    resumeId: string,
    reason: EmailCampaignCancelReason,
  ): Promise<void> {
    const now = Date.now();

    try {
      const result = await this.dynamoClient.send(
        new QueryCommand({
          TableName: this.tableName,
          IndexName: 'ResumeIdIndex',
          KeyConditionExpression: 'resumeId = :resumeId',
          ExpressionAttributeValues: {
            ':resumeId': resumeId,
          },
        }),
      );

      const items = (result.Items as EmailCampaignRecord[] | undefined) ?? [];
      for (const item of items) {
        await this.cancelCampaignRecord(item, reason, now);
      }
    } catch (err) {
      this.logger.error(
        `Failed to load campaigns for resumeId=${resumeId}: ${err instanceof Error ? err.message : 'unknown'}`,
      );
    }
  }

  /**
   * Process all due campaigns.
   */
  async processDueEmails(): Promise<{
    processed: number;
    sent: number;
    failed: number;
    skipped: number;
  }> {
    const now = Date.now();
    let processed = 0;
    let sent = 0;
    let failed = 0;
    let skipped = 0;

    try {
      const scheduledItems = await this.queryCampaignsByIndex('SCHEDULED', now);
      const processingItems = await this.queryCampaignsByIndex('PROCESSING', now);

      const expiredProcessingItems = processingItems.filter((item) => {
        return !item.lockExpiresAt || item.lockExpiresAt < now;
      });

      const itemsToProcess = [...scheduledItems, ...expiredProcessingItems];

      for (const item of itemsToProcess) {
        processed++;
        const currentLockToken = uuidv4();

        try {
          await this.updateCampaignStatus(
            item.id,
            item.status as 'SCHEDULED' | 'PROCESSING',
            'PROCESSING',
            now,
            {},
            currentLockToken,
          );
        } catch (err) {
          if (err instanceof ConditionalCheckFailedException) {
            skipped++;
            continue;
          }
          this.logger.error(
            `Failed to lock campaign ${item.id}: ${err instanceof Error ? err.message : 'unknown'}`,
          );
          skipped++;
          continue;
        }

        const suppressed = await this.isEmailSuppressed(item.email);
        if (suppressed) {
          try {
            await this.updateCampaignStatus(
              item.id,
              'PROCESSING',
              'CANCELLED',
              now,
              { cancelReason: 'unsubscribed' },
              currentLockToken,
            );
          } catch (updateErr) {
            this.logger.error(
              `Failed to cancel suppressed campaign ${item.id}: ${updateErr instanceof Error ? updateErr.message : 'unknown'}`,
            );
          }
          skipped++;
          continue;
        }

        if (item.type === 'paid_customer_testimonial_request') {
          try {
            const history = await this.queryCampaignsByEmail(item.email);
            const hasNegativeFeedback = history.some(
              (historyItem) =>
                historyItem.type === 'paid_customer_feedback' &&
                historyItem.interactionAnswer === 'worse',
            );

            if (hasNegativeFeedback) {
              await this.updateCampaignStatus(
                item.id,
                'PROCESSING',
                'CANCELLED',
                now,
                { cancelReason: 'manual' },
                currentLockToken,
              );
              skipped++;
              continue;
            }
          } catch (err) {
            this.logger.error(
              `Failed to evaluate testimonial history for ${item.email}: ${err instanceof Error ? err.message : 'unknown'}`,
            );
          }
        }

        const fresh = await this.getCampaignById(item.id);
        if (!fresh || fresh.status !== 'PROCESSING' || fresh.lockToken !== currentLockToken) {
          skipped++;
          continue;
        }

        const campaign = { ...item, ...fresh } as EmailCampaignRecord;

        try {
          // Enrich with personalized data from resume analysis (graceful: null on failure)
          const personalizedData = await this.recoveryEmailEnricher.enrichRecoveryEmailData(
            campaign.resumeId,
          );

          let offerCode: string | undefined = undefined;
          try {
            const txsResult = await this.dynamoClient.send(
              new ScanCommand({
                TableName: process.env.TABLE_TRANSACTIONS ?? 'Transactions',
                FilterExpression: 'resumeId = :resumeId',
                ExpressionAttributeValues: { ':resumeId': campaign.resumeId },
              }),
            );
            const items = txsResult.Items ?? [];
            if (items.length > 0) {
              const sorted = items.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
              let resolvedOfferId = sorted[0].offerId;
              if (resolvedOfferId === 'resume_complete') resolvedOfferId = 'COMPLETE';
              if (resolvedOfferId === 'resume_pdf') resolvedOfferId = 'PDF_ONLY';
              if (resolvedOfferId === 'career_kit') resolvedOfferId = 'PRO_INTERVIEW';
              offerCode = resolvedOfferId;
            }
          } catch (err) {
            this.logger.error(`Failed to scan transactions for email campaign: ${err instanceof Error ? err.message : err}`);
          }

          await this.mailService.sendPaywallRecoveryEmail({
            id: campaign.id,
            to: campaign.email,
            resumeId: campaign.resumeId,
            publicEditToken: campaign.publicEditToken,
            candidateName: campaign.candidateName,
            generatedAt: new Date(now),
            type: campaign.type,
            personalizedData,
            lang: campaign.lang,
            offerCode,
          });

          await this.updateCampaignStatus(
            item.id,
            'PROCESSING',
            'SENT',
            now,
            { sentAt: now },
            currentLockToken,
          );
          sent++;
        } catch (err) {
          try {
            await this.updateCampaignStatus(
              item.id,
              'PROCESSING',
              'FAILED',
              now,
              { errorMessage: err instanceof Error ? err.message : 'unknown' },
              currentLockToken,
            );
          } catch (updateErr) {
            this.logger.error(
              `Failed to mark campaign ${item.id} as FAILED: ${updateErr instanceof Error ? updateErr.message : 'unknown'}`,
            );
          }
          failed++;
        }
      }
    } catch (err) {
      this.logger.error(
        `Failed to process due campaigns: ${err instanceof Error ? err.message : 'unknown'}`,
      );
    }

    return { processed, sent, failed, skipped };
  }

  /**
   * Collect aggregated stats for the admin dashboard.
   */
  async getStats(): Promise<{
    scheduled: number;
    sent: number;
    cancelled: number;
    cancelledByPayment: number;
    failed: number;
  }> {
    const now = Date.now();
    if (this.cachedStats && (now - this.lastStatsFetch < EmailCampaignsService.STATS_CACHE_TTL)) {
      return this.cachedStats;
    }

    if (this.activeStatsPromise) {
      if (this.cachedStats) {
        return this.cachedStats;
      }
      return this.activeStatsPromise;
    }

    this.activeStatsPromise = (async () => {
      let scheduled = 0;
      let sent = 0;
      let cancelled = 0;
      let cancelledByPayment = 0;
      let failed = 0;

      try {
        let lastEvaluatedKey: Record<string, unknown> | undefined;
        do {
          const result = await this.dynamoClient.send(
            new ScanCommand({
              TableName: this.tableName,
              ProjectionExpression: '#status, cancelReason',
              ExpressionAttributeNames: {
                '#status': 'status',
              },
              ExclusiveStartKey: lastEvaluatedKey,
            }),
          );

          const items = result.Items as { status: string; cancelReason?: string }[] | undefined;
          for (const item of items ?? []) {
            switch (item.status) {
              case 'SCHEDULED':
                scheduled++;
                break;
              case 'SENT':
                sent++;
                break;
              case 'CANCELLED':
                cancelled++;
                if (item.cancelReason === 'payment_approved') {
                  cancelledByPayment++;
                }
                break;
              case 'FAILED':
                failed++;
                break;
              default:
                break;
            }
          }

          lastEvaluatedKey = result.LastEvaluatedKey as Record<string, unknown> | undefined;
        } while (lastEvaluatedKey);

        const stats = { scheduled, sent, cancelled, cancelledByPayment, failed };
        this.cachedStats = stats;
        this.lastStatsFetch = Date.now();
        return stats;
      } catch (err) {
        this.logger.error(
          `Failed to collect email campaign stats: ${err instanceof Error ? err.message : 'unknown'}`,
        );
        if (this.cachedStats) {
          return this.cachedStats;
        }
        return { scheduled: 0, sent: 0, cancelled: 0, cancelledByPayment: 0, failed: 0 };
      } finally {
        this.activeStatsPromise = null;
      }
    })();

    if (this.cachedStats) {
      return this.cachedStats;
    }
    return this.activeStatsPromise;
  }

  /**
   * List recent campaign records with cursor-based pagination for the admin dashboard.
   */
  async listRecent(
    limit: number,
    cursor?: string,
  ): Promise<{
    items: Partial<EmailCampaignRecord>[];
    cursor: string | null;
  }> {
    let exclusiveStartKey: Record<string, NativeAttributeValue> | undefined;

    if (cursor) {
      try {
        exclusiveStartKey = JSON.parse(
          Buffer.from(cursor, 'base64').toString('utf-8'),
        ) as Record<string, NativeAttributeValue>;
      } catch {
        exclusiveStartKey = undefined;
      }
    }

    try {
      const result = await this.dynamoClient.send(
        new ScanCommand({
          TableName: this.tableName,
          Limit: limit,
          ExclusiveStartKey: exclusiveStartKey,
          ProjectionExpression:
            'id, email, #type, #status, scheduledFor, sentAt, cancelReason, errorMessage, candidateName, createdAt, updatedAt, interactionAnswer, interactionReason, interactedAt',
          ExpressionAttributeNames: {
            '#type': 'type',
            '#status': 'status',
          },
        }),
      );

      const items = (result.Items as Partial<EmailCampaignRecord>[] | undefined) ?? [];

      // Sort by createdAt descending (most recent first)
      items.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));

      let nextCursor: string | null = null;
      if (result.LastEvaluatedKey) {
        nextCursor = Buffer.from(
          JSON.stringify(result.LastEvaluatedKey),
        ).toString('base64');
      }

      return { items, cursor: nextCursor };
    } catch (err) {
      this.logger.error(
        `Failed to list recent campaigns: ${
          err instanceof Error ? err.message : 'unknown'
        }`,
      );
      return { items: [], cursor: null };
    }
  }

  /**
   * Store user interaction for a campaign.
   */
  async registerInteraction(
    campaignId: string,
    answer: string,
    reason?: string,
  ): Promise<void> {
    const now = Date.now();

    await this.dynamoClient.send(
      new UpdateCommand({
        TableName: this.tableName,
        Key: { id: campaignId },
        UpdateExpression:
          'SET interactionAnswer = :interactionAnswer, interactionReason = :interactionReason, interactedAt = :interactedAt, updatedAt = :updatedAt',
        ExpressionAttributeValues: {
          ':interactionAnswer': answer,
          ':interactionReason': reason ?? null,
          ':interactedAt': now,
          ':updatedAt': now,
        },
      }),
    );
  }

  /**
   * Generates a signed unsubscribe URL for the given email address.
   * Uses HMAC-SHA256 so no DB record is needed.
   */
  generateUnsubscribeUrl(email: string): string {
    const secret = this.configService.get<string>('UNSUBSCRIBE_SECRET') ?? 'applin-unsub-secret';
    const apiUrl = this.configService.get<string>('NEXT_PUBLIC_API_URL') ?? 'https://api.applin.com.br';
    const token = generateUnsubscribeToken(email, secret);
    return `${apiUrl}/email-campaigns/unsubscribe?token=${encodeURIComponent(token)}`;
  }

  /**
   * Verifies an unsubscribe token and, if valid, cancels all active campaigns
   * for the email. Returns the email if successful, or null if the token is invalid.
   */
  async unsubscribeByToken(token: string): Promise<string | null> {
    const secret = this.configService.get<string>('UNSUBSCRIBE_SECRET') ?? 'applin-unsub-secret';
    const email = verifyUnsubscribeToken(token, secret);
    if (!email) {
      return null;
    }

    const now = Date.now();
    try {
      const campaigns = await this.queryCampaignsByEmail(email);
      for (const campaign of campaigns) {
        const cancelled = await this.cancelCampaignRecord(campaign, 'unsubscribed', now);
        if (cancelled) {
          this.logger.log(
            JSON.stringify({
              event: 'CAMPAIGN_UNSUBSCRIBED',
              id: campaign.id,
              email: this.maskEmail(email),
            }),
          );
        }
      }
    } catch (err) {
      this.logger.error(
        `Failed to unsubscribe email ${this.maskEmail(email)}: ${
          err instanceof Error ? err.message : 'unknown'
        }`,
      );
    }

    return email;
  }

  private maskEmail(email: string): string {
    const parts = email.split('@');
    if (parts.length !== 2) {
      return 'invalid-email';
    }

    const [local, domain] = parts;
    if (local.length <= 2) {
      return `${local[0]}***@${domain}`;
    }

    return `${local.substring(0, 2)}***@${domain}`;
  }
}
