import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import * as crypto from 'crypto';
import { AppAccountEntity } from './entities/app-account.entity';
import { AppAuthChallengeEntity } from './entities/app-auth-challenge.entity';
import { AppSessionEntity } from './entities/app-session.entity';
import { APP_AUTH_DELIVERY } from './app-auth-delivery.port';
import type { AppAuthDeliveryPort } from './app-auth-delivery.port';

const GENERIC_LOGIN_RESPONSE = { accepted: true } as const;
const CHALLENGE_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const REQUEST_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;

@Injectable()
export class AppAuthService {
  private readonly accountsTable: string;
  private readonly challengesTable: string;
  private readonly sessionsTable: string;

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly dynamo: DynamoDBDocumentClient,
    private readonly config: ConfigService,
    @Inject(APP_AUTH_DELIVERY) private readonly delivery: AppAuthDeliveryPort,
  ) {
    this.accountsTable = this.config.get<string>('APP_ACCOUNTS_TABLE') || 'app_accounts';
    this.challengesTable = this.config.get<string>('APP_AUTH_CHALLENGES_TABLE') || 'app_auth_challenges';
    this.sessionsTable = this.config.get<string>('APP_SESSIONS_TABLE') || 'app_sessions';
  }

  async requestLogin(email: string): Promise<typeof GENERIC_LOGIN_RESPONSE> {
    const normalized = this.normalizeEmail(email);
    const emailHash = this.hash(normalized);
    const now = Date.now();
    const account = await this.getAccount(emailHash);
    const accountRecord: AppAccountEntity = account ?? {
      id: `account_${emailHash}`,
      emailHash,
      emailNormalizedForDelivery: normalized,
      createdAt: now,
      updatedAt: now,
    };
    if (!account) {
      await this.dynamo.send(new PutCommand({ TableName: this.accountsTable, Item: accountRecord, ConditionExpression: 'attribute_not_exists(id)' }));
    }

    const challengeId = `challenge_${emailHash}`;
    const existing = await this.dynamo.send(new GetCommand({ TableName: this.challengesTable, Key: { id: challengeId } }));
    const previous = existing.Item as AppAuthChallengeEntity | undefined;
    if (previous?.nextAllowedAt && previous.nextAllowedAt > now) return GENERIC_LOGIN_RESPONSE;
    const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
    const challenge: AppAuthChallengeEntity = {
      id: challengeId,
      emailHash,
      codeHash: this.hash(code),
      expiresAt: now + CHALLENGE_TTL_MS,
      attempts: 0,
      createdAt: now,
      nextAllowedAt: now + REQUEST_COOLDOWN_MS,
    };
    await this.dynamo.send(new PutCommand({ TableName: this.challengesTable, Item: challenge }));
    await this.delivery.sendCode({ email: normalized, code });
    return GENERIC_LOGIN_RESPONSE;
  }

  async verifyLogin(email: string, code: string): Promise<{ accountId: string; accessToken: string; expiresAt: string }> {
    const normalized = this.normalizeEmail(email);
    const emailHash = this.hash(normalized);
    const result = await this.dynamo.send(new GetCommand({ TableName: this.challengesTable, Key: { id: `challenge_${emailHash}` } }));
    const challenge = result.Item as AppAuthChallengeEntity | undefined;
    const now = Date.now();
    if (!challenge || challenge.usedAt || challenge.expiresAt <= now || challenge.attempts >= MAX_ATTEMPTS) {
      throw new UnauthorizedException('Código inválido ou expirado.');
    }
    if (this.hash(code) !== challenge.codeHash) {
      await this.dynamo.send(new UpdateCommand({
        TableName: this.challengesTable,
        Key: { id: challenge.id },
        UpdateExpression: 'SET attempts = if_not_exists(attempts, :zero) + :one',
        ExpressionAttributeValues: { ':zero': 0, ':one': 1 },
      }));
      throw new UnauthorizedException('Código inválido ou expirado.');
    }
    await this.dynamo.send(new UpdateCommand({
      TableName: this.challengesTable,
      Key: { id: challenge.id },
      ConditionExpression: 'attribute_not_exists(usedAt)',
      UpdateExpression: 'SET usedAt = :usedAt',
      ExpressionAttributeValues: { ':usedAt': now },
    }));
    const account = await this.getAccount(emailHash);
    if (!account) throw new UnauthorizedException('Código inválido ou expirado.');
    await this.dynamo.send(new UpdateCommand({
      TableName: this.accountsTable,
      Key: { id: account.id },
      UpdateExpression: 'SET emailVerifiedAt = :verifiedAt, lastLoginAt = :lastLoginAt, updatedAt = :updatedAt',
      ExpressionAttributeValues: { ':verifiedAt': now, ':lastLoginAt': now, ':updatedAt': now },
    }));
    const accessToken = `app_${crypto.randomBytes(32).toString('hex')}`;
    const expiresAt = now + SESSION_TTL_MS;
    const session: AppSessionEntity = {
      id: this.sessionIdFromToken(accessToken),
      accountId: account.id,
      tokenHash: this.hash(accessToken),
      createdAt: now,
      expiresAt,
    };
    await this.dynamo.send(new PutCommand({ TableName: this.sessionsTable, Item: session }));
    return { accountId: account.id, accessToken, expiresAt: new Date(expiresAt).toISOString() };
  }

  async authenticate(accessToken: string): Promise<AppSessionEntity> {
    if (!accessToken?.startsWith('app_')) throw new UnauthorizedException('Sessão inválida ou expirada.');
    const result = await this.dynamo.send(new GetCommand({ TableName: this.sessionsTable, Key: { id: this.sessionIdFromToken(accessToken) } }));
    const session = result.Item as AppSessionEntity | undefined;
    if (!session || session.revokedAt || session.expiresAt <= Date.now() || !this.constantTimeEqual(session.tokenHash, this.hash(accessToken))) {
      throw new UnauthorizedException('Sessão inválida ou expirada.');
    }
    return session;
  }

  async linkCandidateProfile(accountId: string, candidateProfileId: string): Promise<void> {
    await this.dynamo.send(new UpdateCommand({
      TableName: this.accountsTable,
      Key: { id: accountId },
      ConditionExpression: 'attribute_exists(id)',
      UpdateExpression: 'SET candidateProfileId = :candidateProfileId, updatedAt = :updatedAt',
      ExpressionAttributeValues: { ':candidateProfileId': candidateProfileId, ':updatedAt': Date.now() },
    }));
  }

  private async getAccount(emailHash: string): Promise<AppAccountEntity | null> {
    const result = await this.dynamo.send(new GetCommand({ TableName: this.accountsTable, Key: { id: `account_${emailHash}` } }));
    return (result.Item as AppAccountEntity | undefined) ?? null;
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  private hash(value: string): string {
    return crypto.createHash('sha256').update(value).digest('hex');
  }

  private sessionIdFromToken(token: string): string {
    return `session_${this.hash(token).slice(0, 32)}`;
  }

  private constantTimeEqual(left: string, right: string): boolean {
    const a = Buffer.from(left);
    const b = Buffer.from(right);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
}
