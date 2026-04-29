/* eslint-disable */
import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { MailService } from '../../../infrastructure/mail/mail.service';
import { UsersService } from '../../users/users.service';
import { UserRole } from '../../users/entities/user-role.enum';
import { AuthService } from '../auth.service';
import { ForgotPasswordDto } from '../dto/forgot-password.dto';
import { LoginDto } from '../dto/login.dto';
import { ResetPasswordDto } from '../dto/reset-password.dto';

jest.mock('bcryptjs');

const mockUsersService = {
  findOneByEmail: jest.fn(),
  findByEmailCandidates: jest.fn(),
  findOneById: jest.fn(),
  findOrCreateByGoogleProfile: jest.fn(),
  replacePasswordById: jest.fn(),
  getCredits: jest.fn(),
  confirmEmailWithCode: jest.fn(),
};

const mockJwtService = {
  sign: jest.fn(),
  verifyAsync: jest.fn(),
};

const mockConfigService = {
  get: jest.fn(),
};

const mockMailService = {
  sendEmail: jest.fn(),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    jest.clearAllMocks();
    mockConfigService.get.mockImplementation((key: string) => {
      if (key === 'FRONTEND_URL') return 'http://localhost:3001';
      if (key === 'RESET_PASSWORD_EXPIRES_IN') return '15m';
      return undefined;
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
        {
          provide: MailService,
          useValue: mockMailService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    const loginDto: LoginDto = {
      email: 'test@example.com',
      senha: 'password123',
    };

    const mockUser = {
      id: 'user-id-123',
      nome: 'Test User',
      email: 'test@example.com',
      senha: 'hashed_password',
      role: UserRole.USER,
      isEmailConfirmed: true,
    };

    it('should return an access token when credentials are valid', async () => {
      mockUsersService.findByEmailCandidates.mockResolvedValue([mockUser]);
      mockUsersService.findOneById.mockResolvedValue(mockUser);
      mockUsersService.getCredits.mockResolvedValue({
        credits: 3,
        accountPlan: 'FREE',
      });
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockJwtService.sign.mockReturnValue('mock_jwt_token');

      const result = await service.login(loginDto);

      expect(mockUsersService.findByEmailCandidates).toHaveBeenCalledWith(
        loginDto.email,
      );
      expect(bcrypt.compare).toHaveBeenCalledWith(loginDto.senha, mockUser.senha);
      expect(mockJwtService.sign).toHaveBeenCalledWith({
        username: mockUser.email,
        sub: mockUser.id,
        nome: mockUser.nome,
        role: UserRole.USER,
      });
      expect(result).toEqual({
        access_token: 'mock_jwt_token',
        user: {
          id: 'user-id-123',
          email: 'test@example.com',
          nome: 'Test User',
          role: UserRole.USER,
          isEmailConfirmed: true,
        },
        credits: 3,
        accountPlan: 'FREE',
      });
    });

    it('should throw UnauthorizedException if user is not found', async () => {
      mockUsersService.findByEmailCandidates.mockResolvedValue([]);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
      expect(bcrypt.compare).not.toHaveBeenCalled();
      expect(mockJwtService.sign).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException if password does not match', async () => {
      mockUsersService.findByEmailCandidates.mockResolvedValue([mockUser]);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login(loginDto)).rejects.toThrow(UnauthorizedException);
      expect(mockJwtService.sign).not.toHaveBeenCalled();
    });

    it('should block login when local account email is not confirmed', async () => {
      mockUsersService.findByEmailCandidates.mockResolvedValue([
        {
        ...mockUser,
        isEmailConfirmed: false,
        },
      ]);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      await expect(service.login(loginDto)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
      expect(mockJwtService.sign).not.toHaveBeenCalled();
    });
  });

  describe('forgotPassword', () => {
    const dto: ForgotPasswordDto = { email: 'test@example.com' };

    it('returns generic success when user does not exist', async () => {
      mockUsersService.findByEmailCandidates.mockResolvedValue([]);

      const result = await service.forgotPassword(dto);

      expect(result).toEqual({
        message: 'Se o e-mail existir, enviaremos instruções de recuperação.',
      });
      expect(mockMailService.sendEmail).not.toHaveBeenCalled();
    });

    it('sends reset email for local-password account', async () => {
      mockUsersService.findByEmailCandidates.mockResolvedValue([
        {
        id: 'user-1',
        email: 'test@example.com',
        nome: 'Test',
        senha: 'hash',
        },
      ]);
      mockJwtService.sign.mockReturnValue('reset-token');

      await service.forgotPassword(dto);

      expect(mockJwtService.sign).toHaveBeenCalledWith(
        {
          sub: 'user-1',
          email: 'test@example.com',
          type: 'password_reset',
        },
        { expiresIn: '15m' },
      );
      expect(mockMailService.sendEmail).toHaveBeenCalledWith(
        expect.objectContaining({
          to: 'test@example.com',
          subject: 'Recuperação de senha - Applin',
        }),
      );
    });

    it('sends google-only informational email when account has no local password', async () => {
      mockUsersService.findByEmailCandidates.mockResolvedValue([
        {
        id: 'user-1',
        email: 'test@example.com',
        nome: 'Test',
        senha: undefined,
        },
      ]);

      await service.forgotPassword(dto);

      expect(mockJwtService.sign).not.toHaveBeenCalled();
      expect(mockMailService.sendEmail).not.toHaveBeenCalled();
    });

    it('returns generic message even when frontend url is missing for reset email', async () => {
      mockConfigService.get.mockImplementation((key: string) => {
        if (key === 'RESET_PASSWORD_EXPIRES_IN') return '15m';
        return undefined;
      });
      mockUsersService.findByEmailCandidates.mockResolvedValue([
        {
        id: 'user-1',
        email: 'test@example.com',
        senha: 'hash',
        },
      ]);
      mockJwtService.sign.mockReturnValue('reset-token');

      await expect(service.forgotPassword(dto)).resolves.toEqual({
        message: 'Se o e-mail existir, enviaremos instruções de recuperação.',
      });
    });
  });

  describe('resetPassword', () => {
    const dto: ResetPasswordDto = {
      token: 'reset-token',
      novaSenha: 'novaSenha123',
    };

    it('resets password when token is valid', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({
        sub: 'user-1',
        email: 'test@example.com',
        type: 'password_reset',
      });
      mockUsersService.findOneById.mockResolvedValue({
        id: 'user-1',
        email: 'test@example.com',
        senha: 'hash',
      });
      mockUsersService.replacePasswordById.mockResolvedValue(undefined);

      const result = await service.resetPassword(dto);

      expect(mockUsersService.replacePasswordById).toHaveBeenCalledWith(
        'user-1',
        'novaSenha123',
      );
      expect(result).toEqual({ message: 'Senha redefinida com sucesso.' });
    });

    it('rejects malformed or invalid token', async () => {
      mockJwtService.verifyAsync.mockRejectedValue(new Error('invalid token'));

      await expect(service.resetPassword(dto)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });

    it('rejects wrong-purpose token', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({
        sub: 'user-1',
        email: 'test@example.com',
        type: 'access',
      });

      await expect(service.resetPassword(dto)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });

    it('rejects token when email no longer matches current user', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({
        sub: 'user-1',
        email: 'old@example.com',
        type: 'password_reset',
      });
      mockUsersService.findOneById.mockResolvedValue({
        id: 'user-1',
        email: 'new@example.com',
        senha: 'hash',
      });

      await expect(service.resetPassword(dto)).rejects.toBeInstanceOf(
        UnauthorizedException,
      );
    });

    it('rejects reset for google-only account', async () => {
      mockJwtService.verifyAsync.mockResolvedValue({
        sub: 'user-1',
        email: 'test@example.com',
        type: 'password_reset',
      });
      mockUsersService.findOneById.mockResolvedValue({
        id: 'user-1',
        email: 'test@example.com',
        senha: undefined,
      });

      await expect(service.resetPassword(dto)).rejects.toBeInstanceOf(
        BadRequestException,
      );
    });
  });

  describe('confirmEmail', () => {
    it('delegates email confirmation to users service', async () => {
      mockUsersService.confirmEmailWithCode.mockResolvedValue({
        id: 'user-1',
        nome: 'User',
        email: 'user@example.com',
        role: UserRole.USER,
        isEmailConfirmed: true,
      });

      const result = await service.confirmEmail('user@example.com', '123456');

      expect(mockUsersService.confirmEmailWithCode).toHaveBeenCalledWith(
        'user@example.com',
        '123456',
      );
      expect(result).toEqual({
        message: 'E-mail confirmado com sucesso. Agora você já pode entrar.',
      });
    });
  });
});
