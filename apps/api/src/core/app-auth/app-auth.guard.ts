import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { AppAuthService } from './app-auth.service';

@Injectable()
export class AppAuthGuard implements CanActivate {
  constructor(private readonly auth: AppAuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    if (type !== 'Bearer' || !token) throw new UnauthorizedException('Sessão inválida ou expirada.');
    const session = await this.auth.authenticate(token);
    request['appUser'] = { accountId: session.accountId };
    return true;
  }
}
