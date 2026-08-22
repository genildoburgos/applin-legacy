import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
} from '@aws-sdk/lib-dynamodb';
import * as crypto from 'node:crypto';
import type { AppAccountEntity } from './entities/app-account.entity';
import type { AppAuthChallengeEntity } from './entities/app-auth-challenge.entity';
import type { AppAuthSessionEntity } from './entities/app-auth-session.entity';
import {
  APP_AUTH_DELIVERY,
  type AppAuthDeliveryPort,
} from './ports/app-auth-delivery.port';

const CHALLENGE_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const MAX_CHALLENGE_ATTEMPTS = 5;

@Injectable()
export class AppAuthService {
  private readonly accountsTable = process.env.TABLE_APP_ACCOUNTS ?? 'applin-app-accounts';
  private readonly challengesTable = process.env.TABLE_APP_AUTH_CHALLENGES ?? 'applin-app-auth-challenges';
  private readonly sessionsTable = process.env.TABLE_APP_AUTH_SESSIONS ?? 'applin-app-auth-sessions';

  constructor(
    @Inject('DYNAMO_CLIENT') private readonly dynamoClient: DynamoDBDocumentClient,
    @Inject(APP_AUTH_DELIVERY) private readonly delivery: AppAuthDeliveryPort,
  ) {}

  async requestChallenge(emailInput: string): Promise<{ accepted: true; challengeId: string; expiresInSeconds: number }> {
    const email = emailInput.trim().toLowerCase();
    const challengeId = crypto.randomUUID();
    const code = crypto.randomInt(0, 1_000_000).toString().padStart(6, '0');
    const now = Date.now();
    const expiresAt = now + CHALLENGE_TTL_MS;
    const challenge: AppAuthChallengeEntity = {
      id: challengeId,
      email,
      codeHash: this.hash(`code:${challengeId}:${code}`),
      attempts: 0,
      expiresAt,
      ttl: Math.floor(expiresAt / 1000),
      createdAt: now,
    };

    await this.dynamoClient.send(new PutCommand({
      TableName: this.challengesTable,
      Item: challenge,
      ConditionExpression: 'attribute_not_exists(id)',
    }));
    await this.delivery.deliverChallenge({ email, code, expiresInMinutes: 10 });

    return { accepted: true, challengeId, expiresInSeconds: CHALLENGE_TTL_MS / 1000 };
  }

  async verifyChallenge(challengeId: string, code: string): Promise<{
    accessToken: string;
    expiresInSeconds: number;
    account: AppAccountEntity;
  }> {
    const challenge = await this.getChallenge(challengeId);
    const now = Date.now();
    if (challenge.expiresAt <= now) throw new UnauthorizedException('Challenge expired');
    if (challenge.verifiedAt) throw new UnauthorizedException('Challenge already used');
    if (challenge.attempts >= MAX_CHALLENGE_ATTEMPTS) throw new ForbiddenException('Challenge locked');

    const expected = Buffer.from(challenge.codeHash, 'hex');
    const received = Buffer.from(this.hash(`code:${challenge.id}:${code}`), 'hex');
    if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
      await this.dynamoClient.send(new UpdateCommand({
        TableName: this.challengesTable,
        Key: { id: challenge.id },
        UpdateExpression: 'SET attempts = attempts + :one',
        ConditionExpression: 'attribute_not_exists(verifiedAt) AND expiresAt > :now AND attempts < :max',
        ExpressionAttributeValues: { ':one': 1, ':now': now, ':max': MAX_CHALLENGE_ATTEMPTS },
      }));
      throw new UnauthorizedException('Invalid challenge code');
    }

    try {
      await this.dynamoClient.send(new UpdateCommand({
        TableName: this.challengesTable,
        Key: { id: challenge.id },
        UpdateExpression: 'SET verifiedAt = :now',
        ConditionExpression: 'attribute_not_exists(verifiedAt) AND expiresAt > :now AND attempts < :max',
        ExpressionAttributeValues: { ':now': now, ':max': MAX_CHALLENGE_ATTEMPTS },
      }));
    } catch (error) {
      if (this.isConditionalFailure(error)) throw new UnauthorizedException('Challenge is no longer valid');
      throw error;
    }

    const account = await this.ensureAccount(challenge.email, now);
    if (account.status === 'DELETED') throw new UnauthorizedException('Account has been deleted');
    const sessionId = crypto.randomUUID();
    const secret = crypto.randomBytes(32).toString('base64url');
    const expiresAt = now + SESSION_TTL_MS;
    const session: AppAuthSessionEntity = {
      id: sessionId,
      accountId: account.id,
      tokenHash: this.hash(`session:${sessionId}:${secret}`),
      expiresAt,
      ttl: Math.floor(expiresAt / 1000),
      createdAt: now,
    };
    await this.dynamoClient.send(new PutCommand({ TableName: this.sessionsTable, Item: session }));

    return {
      accessToken: `${sessionId}.${secret}`,
      expiresInSeconds: SESSION_TTL_MS / 1000,
      account,
    };
  }

  async authenticate(accessToken: string): Promise<AppAccountEntity> {
    const [sessionId, secret, extra] = accessToken.split('.');
    if (!sessionId || !secret || extra) throw new UnauthorizedException('Invalid app session');
    const result = await this.dynamoClient.send(new GetCommand({
      TableName: this.sessionsTable,
      Key: { id: sessionId },
    }));
    const session = result.Item as AppAuthSessionEntity | undefined;
    if (!session || session.revokedAt || session.expiresAt <= Date.now()) {
      throw new UnauthorizedException('Invalid or expired app session');
    }
    const expected = Buffer.from(session.tokenHash, 'hex');
    const received = Buffer.from(this.hash(`session:${sessionId}:${secret}`), 'hex');
    if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
      throw new UnauthorizedException('Invalid app session');
    }
    const accountResult = await this.dynamoClient.send(new GetCommand({
      TableName: this.accountsTable,
      Key: { id: session.accountId },
    }));
    if (!accountResult.Item) throw new UnauthorizedException('App account not found');
    const account = accountResult.Item as AppAccountEntity;
    if (account.status === 'DELETED') throw new UnauthorizedException('Account has been deleted');
    return account;
  }

  async revoke(accessToken: string): Promise<void> {
    const [sessionId] = accessToken.split('.');
    if (!sessionId) throw new BadRequestException('Invalid app session');
    await this.dynamoClient.send(new UpdateCommand({
      TableName: this.sessionsTable,
      Key: { id: sessionId },
      UpdateExpression: 'SET revokedAt = :now',
      ExpressionAttributeValues: { ':now': Date.now() },
    }));
  }

  private async getChallenge(id: string): Promise<AppAuthChallengeEntity> {
    const result = await this.dynamoClient.send(new GetCommand({
      TableName: this.challengesTable,
      Key: { id },
    }));
    if (!result.Item) throw new UnauthorizedException('Invalid challenge');
    return result.Item as AppAuthChallengeEntity;
  }

  private async ensureAccount(email: string, now: number): Promise<AppAccountEntity> {
    const id = `app_${this.hash(`account:${email}`).slice(0, 40)}`;
    const account: AppAccountEntity = { id, email, status: 'ACTIVE', createdAt: now, updatedAt: now };
    try {
      await this.dynamoClient.send(new PutCommand({
        TableName: this.accountsTable,
        Item: account,
        ConditionExpression: 'attribute_not_exists(id)',
      }));
      return account;
    } catch (error) {
      if (!this.isConditionalFailure(error)) throw error;
      const existing = await this.dynamoClient.send(new GetCommand({
        TableName: this.accountsTable,
        Key: { id },
      }));
      if (!existing.Item) throw new InternalServerErrorException('App account unavailable');
      return existing.Item as AppAccountEntity;
    }
  }

  private hash(value: string): string {
    const secret = process.env.APP_AUTH_SECRET?.trim();
    if (!secret || secret.length < 32) {
      throw new InternalServerErrorException('APP_AUTH_SECRET must contain at least 32 characters');
    }
    return crypto.createHmac('sha256', secret).update(value).digest('hex');
  }

  private isConditionalFailure(error: unknown): boolean {
    return Boolean(error && typeof error === 'object' && 'name' in error && error.name === 'ConditionalCheckFailedException');
  }
}
