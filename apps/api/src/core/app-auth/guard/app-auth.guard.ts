import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import { AppAuthService } from '../app-auth.service';
import type { AppAccountEntity } from '../entities/app-account.entity';

export interface AppAuthenticatedRequest extends Request {
  appAccount?: AppAccountEntity;
  appAccessToken?: string;
}

@Injectable()
export class AppAuthGuard implements CanActivate {
  constructor(private readonly appAuthService: AppAuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AppAuthenticatedRequest>();
    const [scheme, token] = request.headers.authorization?.split(' ') ?? [];
    if (scheme !== 'Bearer' || !token) throw new UnauthorizedException('Missing app session');
    request.appAccount = await this.appAuthService.authenticate(token);
    request.appAccessToken = token;
    return true;
  }
}
