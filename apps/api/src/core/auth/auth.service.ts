import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  Logger,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { MailService } from '../../infrastructure/mail/mail.service';
import { UsersService } from '../users/users.service';
import { AuthMessageResponseDto } from './dto/auth-message-response.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UserRole } from '../users/entities/user-role.enum';
import { AuthPayload } from './guard/auth-payload.interface';
import { OperationalEventsService } from '../../common/operational-events/operational-events.service';

interface AuthUserRecord {
  id: string;
  email: string;
  nome?: string;
  senha?: string;
  googleId?: string;
  avatarUrl?: string;
  role?: UserRole;
  credits?: number;
  creditsExpiry?: string;
  accountPlan?: string;
  isEmailConfirmed?: boolean;
}

interface PasswordResetPayload {
  sub: string;
  email: string;
  type: 'password_reset';
  iat?: number;
  exp?: number;
}

@Injectable()
export class AuthService {
  private static readonly FORGOT_PASSWORD_GENERIC_MESSAGE =
    'Se o e-mail existir, enviaremos instruções de recuperação.';
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly mailService: MailService,
    @Optional()
    private readonly operationalEventsService?: OperationalEventsService,
  ) { }

  async login(loginDto: LoginDto): Promise<{
    access_token: string;
    user: {
      id: string;
      email: string;
      nome?: string;
      role: UserRole;
      isEmailConfirmed: boolean;
    };
    credits: number;
    creditsExpiry?: string;
    accountPlan: string;
  }> {
    const candidates = (await this.usersService.findByEmailCandidates(
      loginDto.email,
    )) as AuthUserRecord[];
    const localCandidates = candidates.filter(
      (candidate) =>
        typeof candidate.senha === 'string' && candidate.senha.length > 0,
    );

    if (candidates.length === 0) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    if (localCandidates.length === 0) {
      throw new UnauthorizedException(
        'Conta sem credencial local. Use login com Google.',
      );
    }

    let matchedUser: AuthUserRecord | undefined;
    for (const candidate of localCandidates) {
      const isPasswordMatching = await bcrypt.compare(
        loginDto.senha,
        candidate.senha as string,
      );
      if (isPasswordMatching) {
        matchedUser = candidate;
        break;
      }
    }

    if (!matchedUser) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    if (matchedUser.isEmailConfirmed === false) {
      throw new UnauthorizedException(
        'Confirme seu e-mail antes de acessar sua conta.',
      );
    }

    const payload: AuthPayload = {
      username: matchedUser.email,
      sub: matchedUser.id,
      nome: matchedUser.nome,
      role: matchedUser.role ?? UserRole.USER,
    };

    const accessToken = this.jwtService.sign(payload);
    const me = await this.me(matchedUser.id);
    this.emitOperationalEvent({
      event: 'USER_LOGIN_SUCCESS',
      message: 'User login succeeded (local)',
      userId: matchedUser.id,
      userEmailMasked: matchedUser.email,
    });

    return {
      access_token: accessToken,
      user: {
        id: me.id,
        email: me.email,
        nome: me.nome,
        role: me.role,
        isEmailConfirmed: me.isEmailConfirmed,
      },
      credits: me.credits,
      creditsExpiry: me.creditsExpiry,
      accountPlan: me.accountPlan,
    };
  }

  async confirmEmail(
    email: string,
    code: string,
  ): Promise<AuthMessageResponseDto> {
    await this.usersService.confirmEmailWithCode(email, code);
    return {
      message: 'E-mail confirmado com sucesso. Agora você já pode entrar.',
    };
  }

  async resendEmailConfirmation(
    email: string,
  ): Promise<AuthMessageResponseDto> {
    await this.usersService.resendEmailConfirmationCode(email);
    return {
      message: 'Se o e-mail existir e ainda não estiver confirmado, um novo código foi enviado.',
    };
  }

  async forgotPassword(
    dto: ForgotPasswordDto,
  ): Promise<AuthMessageResponseDto> {
    const user = (
      await this.usersService.findByEmailCandidates(dto.email)
    ).find(
      (candidate) =>
        typeof (candidate as AuthUserRecord).senha === 'string' &&
        ((candidate as AuthUserRecord).senha?.length ?? 0) > 0,
    ) as AuthUserRecord | undefined;

    if (!user) {
      return { message: AuthService.FORGOT_PASSWORD_GENERIC_MESSAGE };
    }

    try {
      const token = this.signPasswordResetToken(user);
      const resetUrl = this.buildResetPasswordUrl(token);

      await this.sendPasswordResetEmail(user, resetUrl);
    } catch (error: unknown) {
      this.logger.error(
        JSON.stringify({
          event: 'FORGOT_PASSWORD_DELIVERY_FAILED',
          userId: user.id,
          email: user.email,
          reason: error instanceof Error ? error.message : 'unknown_error',
        }),
      );
    }

    return { message: AuthService.FORGOT_PASSWORD_GENERIC_MESSAGE };
  }

  async resetPassword(
    dto: ResetPasswordDto,
  ): Promise<AuthMessageResponseDto> {
    const payload = await this.verifyPasswordResetToken(dto.token);
    const user = (await this.usersService.findOneById(payload.sub)) as
      | AuthUserRecord
      | undefined;

    if (!user || user.email !== payload.email) {
      throw new UnauthorizedException(
        'Token de recuperação inválido ou expirado.',
      );
    }

    if (!user.senha) {
      throw new BadRequestException(
        'Esta conta usa login com Google e não permite redefinição de senha local.',
      );
    }

    await this.usersService.replacePasswordById(user.id, dto.novaSenha);

    return { message: 'Senha redefinida com sucesso.' };
  }

  async loginWithGoogle(profile: {
    googleId: string;
    email: string;
    nome: string;
    avatarUrl?: string;
  }): Promise<{ access_token: string; redirectUrl: string }> {
    const user = await this.usersService.findOrCreateByGoogleProfile({
      email: profile.email,
      googleId: profile.googleId,
      nome: profile.nome,
      avatarUrl: profile.avatarUrl,
    });
    this.emitOperationalEvent({
      event: 'USER_LOGIN_SUCCESS',
      message: 'User login succeeded (google)',
      userId: user.id,
      userEmailMasked: user.email,
    });

    const accessToken = this.signAccessToken(user);
    const frontendBaseUrl =
      this.configService.get<string>('GOOGLE_AUTH_SUCCESS_REDIRECT_URL') ??
      this.configService.get<string>('FRONTEND_URL') ??
      'http://localhost:3000';

    const redirectUrl = frontendBaseUrl;

    return {
      access_token: accessToken,
      redirectUrl,
    };
  }

  async me(
    userId: string,
  ): Promise<{
    id: string;
    email: string;
    nome?: string;
    role: UserRole;
    isEmailConfirmed: boolean;
    credits: number;
    creditsExpiry?: string;
    accountPlan: string;
  }> {
    const user = (await this.usersService.findOneById(userId)) as
      | AuthUserRecord
      | undefined;

    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado');
    }

    const credits = await this.usersService.getCredits(user.id);
    const accountPlan = 'ELITE';

    return {
      id: user.id,
      email: user.email,
      nome: user.nome,
      role: user.role ?? UserRole.USER,
      isEmailConfirmed: user.isEmailConfirmed !== false,
      credits: credits.credits,
      creditsExpiry: credits.creditsExpiry,
      accountPlan,
    };
  }

  private signAccessToken(user: AuthUserRecord): string {
    const payload: AuthPayload = {
      username: user.email,
      sub: user.id,
      nome: user.nome,
      role: user.role ?? UserRole.USER,
    };

    return this.jwtService.sign(payload);
  }

  private signPasswordResetToken(user: AuthUserRecord): string {
    const expiresIn =
      this.configService.get<string>('RESET_PASSWORD_EXPIRES_IN') || '15m';

    return this.jwtService.sign(
      {
        sub: user.id,
        email: user.email,
        type: 'password_reset',
      } as PasswordResetPayload,
      { expiresIn },
    );
  }

  private async verifyPasswordResetToken(
    token: string,
  ): Promise<PasswordResetPayload> {
    try {
      const payload = await this.jwtService.verifyAsync<PasswordResetPayload>(
        token,
      );

      if (payload.type !== 'password_reset' || !payload.sub || !payload.email) {
        throw new UnauthorizedException(
          'Token de recuperação inválido ou expirado.',
        );
      }

      return payload;
    } catch {
      throw new UnauthorizedException(
        'Token de recuperação inválido ou expirado.',
      );
    }
  }

  private buildResetPasswordUrl(token: string): string {
    const frontendBaseUrl = this.configService.get<string>('FRONTEND_URL')?.trim();

    if (!frontendBaseUrl) {
      throw new InternalServerErrorException('FRONTEND_URL is not configured');
    }

    return `${frontendBaseUrl.replace(/\/$/, '')}/resetar-senha?token=${encodeURIComponent(token)}`;
  }

  private async sendPasswordResetEmail(
    user: AuthUserRecord,
    resetUrl: string,
  ): Promise<void> {
    await this.mailService.sendEmail({
      to: user.email,
      subject: 'Recuperação de senha - Applin',
      html: `
        <p>Olá${user.nome ? `, ${user.nome}` : ''}.</p>
        <p>Recebemos um pedido para redefinir a sua senha.</p>
        <p><a href="${resetUrl}">Clique aqui para criar uma nova senha</a></p>
        <p>Se você não solicitou essa alteração, ignore este e-mail.</p>
      `,
      text: `Recebemos um pedido para redefinir a sua senha. Acesse: ${resetUrl}`,
    });
  }

  private async sendGoogleOnlyAccountEmail(user: AuthUserRecord): Promise<void> {
    await this.mailService.sendEmail({
      to: user.email,
      subject: 'Sua conta Applin usa login com Google',
      html: `
        <p>Olá${user.nome ? `, ${user.nome}` : ''}.</p>
        <p>A sua conta está vinculada ao login com Google e não possui senha local para recuperação.</p>
        <p>Para acessar a plataforma, continue usando o botão de login com Google.</p>
      `,
      text:
        'A sua conta está vinculada ao login com Google e não possui senha local para recuperação.',
    });
  }

  private emitOperationalEvent(input: {
    event: string;
    message: string;
    userId?: string;
    userEmailMasked?: string;
  }): void {
    this.operationalEventsService?.emit({
      event: input.event,
      level: 'info',
      message: input.message,
      userId: input.userId,
      userEmailMasked: input.userEmailMasked,
    });
  }
}
