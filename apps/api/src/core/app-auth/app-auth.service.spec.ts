import { PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { AppAuthService } from './app-auth.service';

describe('AppAuthService', () => {
  const dynamo = { send: jest.fn() };
  const delivery = { sendCode: jest.fn() };
  let service: AppAuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AppAuthService(dynamo as never, { get: jest.fn() } as unknown as ConfigService, delivery);
  });

  it('returns the same generic response without exposing account existence', async () => {
    dynamo.send
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({});
    await expect(service.requestLogin(' Ana@Example.com ')).resolves.toEqual({ accepted: true });
    expect(delivery.sendCode).toHaveBeenCalledWith(expect.objectContaining({ email: 'ana@example.com', code: expect.stringMatching(/^\d{6}$/) }));
  });

  it('hashes the code, consumes it once and returns a hashed-session-backed token', async () => {
    const account = { id: 'account_hash', emailHash: expect.any(String), createdAt: 1, updatedAt: 1 };
    const code = '123456';
    const codeHash = crypto.createHash('sha256').update(code).digest('hex');
    dynamo.send
      .mockResolvedValueOnce({ Item: { id: 'challenge_hash', emailHash: 'hash', codeHash, attempts: 0, expiresAt: Date.now() + 10000 } })
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({ Item: account })
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce({});
    const result = await service.verifyLogin('ana@example.com', code);
    expect(result.accountId).toBe('account_hash');
    expect(result.accessToken).toMatch(/^app_/);
    const sessionPut = dynamo.send.mock.calls[4][0];
    expect(sessionPut).toBeInstanceOf(PutCommand);
    expect(sessionPut.input.Item.tokenHash).not.toBe(result.accessToken);
    expect(sessionPut.input.Item.tokenHash).toHaveLength(64);
  });

  it('rejects an invalid code and increments attempts without revealing account state', async () => {
    dynamo.send.mockResolvedValueOnce({ Item: { id: 'challenge_hash', codeHash: 'different', attempts: 0, expiresAt: Date.now() + 10000 } }).mockResolvedValueOnce({});
    await expect(service.verifyLogin('ana@example.com', '123456')).rejects.toThrow('Código inválido ou expirado.');
    expect(dynamo.send.mock.calls[1][0]).toBeInstanceOf(UpdateCommand);
  });

  it('accepts a valid unexpired session and rejects an expired one', async () => {
    const token = 'app_' + 'a'.repeat(64);
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    dynamo.send.mockResolvedValueOnce({ Item: { id: 'session_' + hash.slice(0, 32), accountId: 'account_hash', tokenHash: hash, expiresAt: Date.now() + 10000 } });
    await expect(service.authenticate(token)).resolves.toMatchObject({ accountId: 'account_hash' });
    dynamo.send.mockResolvedValueOnce({ Item: { id: 'session_old', accountId: 'account_hash', tokenHash: hash, expiresAt: Date.now() - 1 } });
    await expect(service.authenticate(token)).rejects.toThrow('Sessão inválida ou expirada.');
  });
});
