import { UnauthorizedException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppAuthService } from '../app-auth.service';
import { APP_AUTH_DELIVERY, type AppAuthDeliveryPort } from '../ports/app-auth-delivery.port';

interface CommandInput {
  TableName: string;
  Item?: Record<string, unknown>;
  Key?: { id: string };
  ExpressionAttributeValues?: Record<string, unknown>;
  UpdateExpression?: string;
  ConditionExpression?: string;
}

interface CommandLike { input: CommandInput }

describe('AppAuthService', () => {
  let service: AppAuthService;
  let deliveredCode: string;
  let store: Map<string, Record<string, unknown>>;

  beforeEach(async () => {
    process.env.APP_AUTH_SECRET = 'app-auth-test-secret-with-at-least-32-characters';
    store = new Map();
    const delivery: AppAuthDeliveryPort = {
      deliverChallenge: jest.fn(async ({ code }) => { deliveredCode = code; }),
    };
    const dynamoClient = {
      send: jest.fn(async (command: CommandLike) => {
        const input = command.input;
        const key = `${input.TableName}:${input.Key?.id ?? input.Item?.id}`;
        if (command.constructor.name === 'PutCommand') {
          if (input.ConditionExpression && store.has(key)) {
            const error = new Error('conditional');
            error.name = 'ConditionalCheckFailedException';
            throw error;
          }
          store.set(key, structuredClone(input.Item as Record<string, unknown>));
          return {};
        }
        if (command.constructor.name === 'GetCommand') {
          return { Item: store.get(key) ? structuredClone(store.get(key)) : undefined };
        }
        if (command.constructor.name === 'UpdateCommand') {
          const item = store.get(key);
          if (!item) return {};
          const values = input.ExpressionAttributeValues ?? {};
          if (input.UpdateExpression?.includes('attempts = attempts +')) {
            item.attempts = Number(item.attempts) + 1;
          } else if (input.UpdateExpression?.includes('verifiedAt')) {
            if (item.verifiedAt) {
              const error = new Error('conditional');
              error.name = 'ConditionalCheckFailedException';
              throw error;
            }
            item.verifiedAt = values[':now'];
          } else if (input.UpdateExpression?.includes('revokedAt')) {
            item.revokedAt = values[':now'];
          }
          store.set(key, item);
          return {};
        }
        return {};
      }),
    };
    const module = await Test.createTestingModule({
      providers: [
        AppAuthService,
        { provide: 'DYNAMO_CLIENT', useValue: dynamoClient },
        { provide: APP_AUTH_DELIVERY, useValue: delivery },
      ],
    }).compile();
    service = module.get(AppAuthService);
  });

  afterEach(() => delete process.env.APP_AUTH_SECRET);

  it('requests, verifies and authenticates a passwordless session', async () => {
    const requested = await service.requestChallenge(' User@Example.com ');
    const verified = await service.verifyChallenge(requested.challengeId, deliveredCode);
    const account = await service.authenticate(verified.accessToken);

    expect(requested).toMatchObject({ accepted: true, expiresInSeconds: 600 });
    expect(deliveredCode).toMatch(/^\d{6}$/);
    expect(verified.account.email).toBe('user@example.com');
    expect(account.id).toBe(verified.account.id);
  });

  it('rejects invalid, reused and expired challenges', async () => {
    const invalid = await service.requestChallenge('user@example.com');
    await expect(service.verifyChallenge(invalid.challengeId, '999999')).rejects.toBeInstanceOf(UnauthorizedException);

    const reused = await service.requestChallenge('user@example.com');
    await service.verifyChallenge(reused.challengeId, deliveredCode);
    await expect(service.verifyChallenge(reused.challengeId, deliveredCode)).rejects.toBeInstanceOf(UnauthorizedException);

    const expired = await service.requestChallenge('user@example.com');
    const challenge = store.get(`applin-app-auth-challenges:${expired.challengeId}`);
    if (challenge) challenge.expiresAt = Date.now() - 1;
    await expect(service.verifyChallenge(expired.challengeId, deliveredCode)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('revokes sessions without affecting another session', async () => {
    const firstChallenge = await service.requestChallenge('user@example.com');
    const first = await service.verifyChallenge(firstChallenge.challengeId, deliveredCode);
    const secondChallenge = await service.requestChallenge('user@example.com');
    const second = await service.verifyChallenge(secondChallenge.challengeId, deliveredCode);

    await service.revoke(first.accessToken);
    await expect(service.authenticate(first.accessToken)).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(service.authenticate(second.accessToken)).resolves.toMatchObject({ email: 'user@example.com' });
  });

  it('rejects malformed and tampered sessions', async () => {
    await expect(service.authenticate('invalid')).rejects.toBeInstanceOf(UnauthorizedException);
    const challenge = await service.requestChallenge('user@example.com');
    const verified = await service.verifyChallenge(challenge.challengeId, deliveredCode);
    const [id] = verified.accessToken.split('.');
    await expect(service.authenticate(`${id}.tampered`)).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
