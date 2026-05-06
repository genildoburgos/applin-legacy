import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { UsersService } from '../../users/users.service';
import { UserRole } from '../../users/entities/user-role.enum';
import { ROLES_KEY } from '../roles.decorator';

interface UserPayload {
  id?: string;
  role?: UserRole;
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user as UserPayload | undefined;

    if (!user?.id) {
      throw new ForbiddenException('User not found in request');
    }

    const userRecord = await this.usersService.findOneById(user.id);
    const persistedRole =
      (userRecord?.role as UserRole | undefined) ?? user.role ?? UserRole.USER;

    if (!requiredRoles.includes(persistedRole)) {
      throw new ForbiddenException('Access denied: insufficient role');
    }

    request.user = { ...request.user, role: persistedRole };
    return true;
  }
}
