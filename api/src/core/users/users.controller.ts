/* eslint-disable */
import { Controller, Post, Body, Get, UseGuards, HttpException, HttpStatus, Query } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { AuthGuard } from '../auth/guard/auth.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RolesGuard } from '../auth/guard/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from './entities/user-role.enum';
import { Throttle } from '@nestjs/throttler';
import { ListUsersQueryDto } from './dto/list-users-query.dto';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({ status: 201, description: 'User created', type: CreateUserDto })
  async create(@Body() createUserDto: CreateUserDto) {
    const allowPublic = process.env.ALLOW_PUBLIC_REGISTRATION === 'true';
    const adminSecret = process.env.ADMIN_REGISTRATION_SECRET;

    const providedAdminToken = createUserDto.adminToken;

    if (!allowPublic) {
      const adminSecretConfigured = !!adminSecret;
      const hasValidAdminToken = !!providedAdminToken && providedAdminToken === adminSecret;

      if (!adminSecretConfigured || !hasValidAdminToken) {
        // Return exact JSON required and 403 status
        throw new HttpException(
          { error: 'O cadastro público está desativado no momento.' },
          HttpStatus.FORBIDDEN,
        );
      }
    }

    delete createUserDto.adminToken;

    return this.usersService.create(createUserDto);
  }

  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get()
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'List users (admin only)' })
  @ApiResponse({ status: 200, description: 'List of users' })
  async findAll(@Query() query: ListUsersQueryDto) {
    return this.usersService.findAll(query.limit, query.cursor);
  }
}
