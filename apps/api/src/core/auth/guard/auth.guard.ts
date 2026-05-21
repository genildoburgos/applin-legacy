import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { AuthPayload } from './auth-payload.interface';
import { IS_PUBLIC_KEY } from '../public.decorator';
import { RequestContext } from '../../../common/request-context/request-context';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    if (!token) {
      throw new UnauthorizedException();
    }
    try {
      const payload: AuthPayload = await this.jwtService.verifyAsync(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      if (!payload.sub || !payload.username) {
        throw new UnauthorizedException();
      }

      request.user = {
        id: payload.sub,
        email: payload.username,
        nome: payload.nome,
        role: payload.role,
      };
      RequestContext.setActor({
        userId: payload.sub,
        userEmail: payload.username,
      });
    } catch {
      throw new UnauthorizedException();
    }
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type === 'Bearer' && token) {
      return token;
    }

    const cookieHeader = request.headers.cookie;
    if (!cookieHeader) {
      return undefined;
    }

    const cookieName = this.configService.get<string>('AUTH_COOKIE_NAME') ?? 'access_token';
    for (const chunk of cookieHeader.split(';')) {
      const [rawName, ...rawValueParts] = chunk.trim().split('=');
      if (!rawName || rawValueParts.length === 0) {
        continue;
      }
      if (rawName === cookieName) {
        return decodeURIComponent(rawValueParts.join('='));
      }
    }

    return undefined;
  }
}
