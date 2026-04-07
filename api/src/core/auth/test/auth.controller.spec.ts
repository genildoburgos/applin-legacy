import { AuthController } from '../auth.controller';
import { AuthService } from '../auth.service';

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(() => {
    const serviceMock = {
      login: jest.fn(),
      me: jest.fn().mockResolvedValue({
        id: 'user-1',
        email: 'user@example.com',
        nome: 'User',
      }),
    } as unknown as AuthService;

    controller = new AuthController(serviceMock);
  });

  it('returns authenticated user data on /auth/me', async () => {
    const result = await controller.me({
      user: { id: 'user-1' },
    } as never);

    expect(result).toEqual({
      id: 'user-1',
      email: 'user@example.com',
      nome: 'User',
    });
  });
});
