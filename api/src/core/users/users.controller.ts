/* eslint-disable */
import {
  Controller,
  Post,
  Body,
  Get,
  Patch,
  UseGuards,
  HttpException,
  HttpStatus,
  Query,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateMeDto } from './dto/update-me.dto';
import { GetCreditsResponseDto } from './dto/get-credits-response.dto';
import { AuthGuard } from '../auth/guard/auth.guard';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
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
  @ApiResponse({ status: 409, description: 'E-mail já cadastrado' })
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

  @UseGuards(AuthGuard)
  @Get('me/credits')
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Retorna os créditos disponíveis do usuário autenticado' })
  @ApiResponse({ status: 200, description: 'Créditos do usuário', type: GetCreditsResponseDto })
  @ApiResponse({ status: 404, description: 'Usuário não encontrado' })
  async getMyCredits(@Req() req: Request) {
    const authUser = req.user as { id: string };
    return this.usersService.getCredits(authUser.id);
  }

  @UseGuards(AuthGuard)
  @Patch('me')
  @ApiBearerAuth('JWT')
  @ApiOperation({
    summary: 'Atualizar dados do usuário autenticado (nome, e-mail, senha)',
  })
  @ApiResponse({ status: 200, description: 'Perfil atualizado' })
  @ApiResponse({ status: 409, description: 'E-mail já cadastrado' })
  async updateMe(@Req() req: Request, @Body() dto: UpdateMeDto) {
    const authUser = req.user as { id: string };
    return this.usersService.updateMe(authUser.id, dto);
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
