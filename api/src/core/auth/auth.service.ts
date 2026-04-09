import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from './dto/login.dto';
import { AuthPayload } from './guard/auth-payload.interface';
import { UserRole } from '../users/entities/user-role.enum';
import { ConfigService } from '@nestjs/config';

interface AuthUserRecord {
  id: string;
  email: string;
  nome?: string;
  senha?: string;
  googleId?: string;
  avatarUrl?: string;
  role?: UserRole;
}

@Injectable()
export class AuthService {

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async login(loginDto: LoginDto): Promise<{ access_token: string }> {
    const user = (await this.usersService.findOneByEmail(
      loginDto.email,
    )) as AuthUserRecord | undefined;

    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    if (!user.senha) {
      throw new UnauthorizedException('Conta sem credencial local. Use login com Google.');
    }

    const isPasswordMatching = await bcrypt.compare(
      loginDto.senha,
      user.senha,
    );

    if (!isPasswordMatching) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const payload: AuthPayload = {
      username: user.email,
      sub: user.id,
      nome: user.nome,
      role: user.role ?? UserRole.USER,
    };

    return {
      access_token: this.jwtService.sign(payload),
    };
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

    const accessToken = this.signAccessToken(user);
    const frontendBaseUrl =
      this.configService.get<string>('GOOGLE_AUTH_SUCCESS_REDIRECT_URL') ??
      this.configService.get<string>('FRONTEND_URL') ??
      'http://localhost:3000';

    const separator = frontendBaseUrl.includes('?') ? '&' : '?';
    const redirectUrl = `${frontendBaseUrl}${separator}access_token=${encodeURIComponent(accessToken)}`;

    return {
      access_token: accessToken,
      redirectUrl,
    };
  }

  async me(
    userId: string,
  ): Promise<{ id: string; email: string; nome?: string; role: UserRole }> {
    const user = (await this.usersService.findOneById(userId)) as
      | AuthUserRecord
      | undefined;

    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado');
    }

    return {
      id: user.id,
      email: user.email,
      nome: user.nome,
      role: user.role ?? UserRole.USER,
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
}
