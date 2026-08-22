import { Inject, Injectable, Logger } from '@nestjs/common';
import { DynamoDBDocumentClient, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import type { AppAccountEntity } from './entities/app-account.entity';
import { KitRepository } from '../kits/kit.repository';

export function getShadowProfileId(email: string): string {
  return `anon_${email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
}

@Injectable()
export class AccountLinkingService {
  private readonly logger = new Logger(AccountLinkingService.name);
  private readonly transactionsTable = process.env.TABLE_TRANSACTIONS ?? 'Transactions';
  private readonly accountsTable = process.env.TABLE_APP_ACCOUNTS ?? 'applin-app-accounts';

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly client: DynamoDBDocumentClient,
    private readonly kits: KitRepository,
  ) {}

  async linkShadowProfile(account: AppAccountEntity): Promise<{ migratedKits: number; migratedTransactions: number }> {
    const shadowIds = [getShadowProfileId(account.email), `anon_${account.email.trim().toLowerCase()}`].filter((id, index, all) => all.indexOf(id) === index);
    const shadowKits = (await Promise.all(shadowIds.map((id) => this.kits.findByUserId(id)))).flat().filter((kit, index, all) => all.findIndex((candidate) => candidate.kitId === kit.kitId) === index);
    const transactions = await this.findTransactionsByUser(shadowIds, account.email);

    for (const kit of shadowKits) await this.kits.updateKitUserId(kit.kitId, account.id);
    for (const transaction of transactions) {
      await this.client.send(new UpdateCommand({
        TableName: this.transactionsTable,
        Key: { paymentId: transaction.paymentId },
        UpdateExpression: 'SET userId = :userId, updatedAt = :updatedAt',
        ExpressionAttributeValues: { ':userId': account.id, ':updatedAt': Date.now() },
      }));
    }

    if (shadowKits.length || transactions.length) {
      await this.client.send(new UpdateCommand({
        TableName: this.accountsTable,
        Key: { id: shadowIds[0] },
        UpdateExpression: 'SET #status = :deleted, deletedAt = :deletedAt',
        ExpressionAttributeNames: { '#status': 'status' },
        ExpressionAttributeValues: { ':deleted': 'DELETED', ':deletedAt': Date.now() },
      })).catch(() => undefined);
      this.logger.log(JSON.stringify({ event: 'SHADOW_PROFILE_LINKED', shadowIds, accountId: account.id, migratedKits: shadowKits.length, migratedTransactions: transactions.length }));
    }

    return { migratedKits: shadowKits.length, migratedTransactions: transactions.length };
  }

  private async findTransactionsByUser(userIds: string[], email: string): Promise<Array<{ paymentId: string }>> {
    const result = await this.client.send(new ScanCommand({
      TableName: this.transactionsTable,
      FilterExpression: `(${userIds.map((_, index) => `#userId = :userId${index}`).join(' OR ')}) OR #email = :email`,
      ExpressionAttributeNames: { '#userId': 'userId', '#email': 'email' },
      ExpressionAttributeValues: { ...Object.fromEntries(userIds.map((id, index) => [`:userId${index}`, id])), ':email': email },
    }));
    return (result.Items as Array<{ paymentId: string }> | undefined) ?? [];
  }
}
