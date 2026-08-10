import { UnauthorizedException } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { AppAuthGuard, type AppAuthenticatedRequest } from '../guard/app-auth.guard';

describe('AppAuthGuard', () => {
  const account = { id: 'app-1', email: 'user@example.com', status: 'ACTIVE' as const, createdAt: 1, updatedAt: 1 };

  function context(authorization?: string): { context: ExecutionContext; request: AppAuthenticatedRequest } {
    const request = { headers: { authorization } } as AppAuthenticatedRequest;
    return {
      request,
      context: { switchToHttp: () => ({ getRequest: () => request }) } as ExecutionContext,
    };
  }

  it('authenticates only app bearer sessions and attaches the account', async () => {
    const appAuthService = { authenticate: jest.fn().mockResolvedValue(account) };
    const guard = new AppAuthGuard(appAuthService as never);
    const test = context('Bearer session.token');

    await expect(guard.canActivate(test.context)).resolves.toBe(true);
    expect(test.request.appAccount).toEqual(account);
    expect(test.request.appAccessToken).toBe('session.token');
  });

  it('rejects missing tokens without consulting admin auth', async () => {
    const appAuthService = { authenticate: jest.fn() };
    const guard = new AppAuthGuard(appAuthService as never);
    await expect(guard.canActivate(context().context)).rejects.toBeInstanceOf(UnauthorizedException);
    expect(appAuthService.authenticate).not.toHaveBeenCalled();
  });
});
