import { AuthController } from '../auth.controller';
import { AuthService } from '../auth.service';

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(() => {
    const serviceMock = {
      login: jest.fn(),
      forgotPassword: jest.fn().mockResolvedValue({
        message: 'Se o e-mail existir, enviaremos instruções de recuperação.',
      }),
      resetPassword: jest.fn().mockResolvedValue({
        message: 'Senha redefinida com sucesso.',
      }),
      confirmEmail: jest.fn().mockResolvedValue({
        message: 'E-mail confirmado com sucesso. Agora você já pode entrar.',
      }),
      resendEmailConfirmation: jest.fn().mockResolvedValue({
        message:
          'Se o e-mail existir e ainda não estiver confirmado, um novo código foi enviado.',
      }),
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

  it('delegates forgot-password to auth service', async () => {
    const result = await controller.forgotPassword({
      email: 'user@example.com',
    });

    expect(result).toEqual({
      message: 'Se o e-mail existir, enviaremos instruções de recuperação.',
    });
  });

  it('delegates reset-password to auth service', async () => {
    const result = await controller.resetPassword({
      token: 'reset-token',
      novaSenha: 'novaSenha123',
    });

    expect(result).toEqual({
      message: 'Senha redefinida com sucesso.',
    });
  });

  it('delegates confirm-email to auth service', async () => {
    const result = await controller.confirmEmail({
      email: 'user@example.com',
      code: '123456',
    });

    expect(result).toEqual({
      message: 'E-mail confirmado com sucesso. Agora você já pode entrar.',
    });
  });
});
