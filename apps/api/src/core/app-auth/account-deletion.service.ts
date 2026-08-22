import { Inject, Injectable, Logger } from '@nestjs/common';
import { DynamoDBDocumentClient, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { S3Service } from '../../infrastructure/aws/s3/s3.service';
import { MailService } from '../../infrastructure/mail/mail.service';
import { KitRepository } from '../kits/kit.repository';
import type { AppAccountEntity } from './entities/app-account.entity';

@Injectable()
export class AccountDeletionService {
  private readonly logger = new Logger(AccountDeletionService.name);
  private readonly accountsTable = process.env.TABLE_APP_ACCOUNTS ?? 'applin-app-accounts';
  private readonly sessionsTable = process.env.TABLE_APP_AUTH_SESSIONS ?? 'applin-app-auth-sessions';
  private readonly transactionsTable = process.env.TABLE_TRANSACTIONS ?? 'Transactions';

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly client: DynamoDBDocumentClient,
    private readonly kits: KitRepository,
    private readonly s3: S3Service,
    private readonly mail: MailService,
  ) {}

  async deleteAccount(account: AppAccountEntity): Promise<void> {
    const kits = await this.kits.findByUserId(account.id);
    await this.revokeSessions(account.id);

    for (const kit of kits) {
      for (const material of Object.values(kit.materials)) {
        if (material.s3Key) {
          try { await this.s3.deleteFile(material.s3Key); }
          catch (error) { this.logger.error(JSON.stringify({ event: 'ACCOUNT_DELETION_S3_FAILED', kitId: kit.kitId, reason: error instanceof Error ? error.message : String(error) })); }
        }
      }
      await this.kits.anonymizeKit(kit.kitId);
    }

    const transactions = await this.findTransactions(account.id);
    for (const transaction of transactions) {
      await this.client.send(new UpdateCommand({
        TableName: this.transactionsTable,
        Key: { paymentId: transaction.paymentId },
        UpdateExpression: 'SET userId = :deletedUser, email = :email, updatedAt = :updatedAt REMOVE resumeId',
        ExpressionAttributeValues: { ':deletedUser': 'DELETED_USER', ':email': null, ':updatedAt': Date.now() },
      }));
    }

    const deletedAt = Date.now();
    await this.client.send(new UpdateCommand({
      TableName: this.accountsTable,
      Key: { id: account.id },
      UpdateExpression: 'SET #status = :status, deletedAt = :deletedAt, updatedAt = :updatedAt REMOVE email, passwordHash',
      ExpressionAttributeNames: { '#status': 'status' },
      ExpressionAttributeValues: { ':status': 'DELETED', ':deletedAt': deletedAt, ':updatedAt': deletedAt },
    }));
    await this.mail.sendAccountDeletedEmail(account.email);
    this.logger.log(JSON.stringify({ event: 'ACCOUNT_DELETED', accountId: account.id, kits: kits.length, transactions: transactions.length, deletedAt }));
  }

  private async revokeSessions(accountId: string): Promise<void> {
    const result = await this.client.send(new ScanCommand({
      TableName: this.sessionsTable,
      FilterExpression: '#accountId = :accountId AND attribute_not_exists(revokedAt)',
      ExpressionAttributeNames: { '#accountId': 'accountId' },
      ExpressionAttributeValues: { ':accountId': accountId },
    }));
    for (const session of (result.Items as Array<{ id: string }> | undefined) ?? []) {
      await this.client.send(new UpdateCommand({ TableName: this.sessionsTable, Key: { id: session.id }, UpdateExpression: 'SET revokedAt = :now', ExpressionAttributeValues: { ':now': Date.now() } }));
    }
  }

  private async findTransactions(accountId: string): Promise<Array<{ paymentId: string }>> {
    const result = await this.client.send(new ScanCommand({
      TableName: this.transactionsTable,
      FilterExpression: '#userId = :accountId',
      ExpressionAttributeNames: { '#userId': 'userId' },
      ExpressionAttributeValues: { ':accountId': accountId },
    }));
    return (result.Items as Array<{ paymentId: string }> | undefined) ?? [];
  }
}
