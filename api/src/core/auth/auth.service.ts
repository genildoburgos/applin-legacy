import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from './dto/login.dto';
import { AuthPayload } from './guard/auth-payload.interface';
import { UserRole } from '../users/entities/user-role.enum';

interface AuthUserRecord {
  id: string;
  email: string;
  nome?: string;
  senha: string;
  role?: UserRole;
}

@Injectable()
export class AuthService {

  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(loginDto: LoginDto): Promise<{ access_token: string }> {
    const user = (await this.usersService.findOneByEmail(
      loginDto.email,
    )) as AuthUserRecord | undefined;

    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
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
}
