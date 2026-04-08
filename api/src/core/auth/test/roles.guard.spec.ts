import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ExecutionContext } from '@nestjs/common';
import { RolesGuard } from '../guard/roles.guard';
import { UsersService } from '../../users/users.service';
import { UserRole } from '../../users/entities/user-role.enum';
import { ROLES_KEY } from '../roles.decorator';

describe('RolesGuard', () => {
  const reflector = {
    getAllAndOverride: jest.fn(),
  } as unknown as Reflector;
  const usersService = {
    findOneById: jest.fn(),
  } as unknown as UsersService;
  const guard = new RolesGuard(reflector, usersService);

  const createContext = (userId?: string): ExecutionContext =>
    ({
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => ({
          user: userId ? { id: userId } : undefined,
        }),
      }),
    }) as unknown as ExecutionContext;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('allows access for admin role when route requires admin', async () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue([UserRole.ADMIN]);
    (usersService.findOneById as jest.Mock).mockResolvedValue({
      id: 'user-1',
      role: UserRole.ADMIN,
    });

    const result = await guard.canActivate(createContext('user-1'));

    expect(reflector.getAllAndOverride).toHaveBeenCalledWith(ROLES_KEY, expect.any(Array));
    expect(result).toBe(true);
  });

  it('denies access for non-admin role when route requires admin', async () => {
    (reflector.getAllAndOverride as jest.Mock).mockReturnValue([UserRole.ADMIN]);
    (usersService.findOneById as jest.Mock).mockResolvedValue({
      id: 'user-1',
      role: UserRole.USER,
    });

    await expect(guard.canActivate(createContext('user-1'))).rejects.toThrow(
      new ForbiddenException('Access denied: insufficient role'),
    );
  });
});
