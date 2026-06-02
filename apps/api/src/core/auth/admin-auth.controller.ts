import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import * as bcrypt from 'bcryptjs';
import { AdminLoginDto } from './dto/admin-login.dto';

@ApiTags('admin/auth')
@Controller('admin/auth')
export class AdminAuthController {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  @Post('login')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Admin login and receive a JWT access token' })
  @ApiBody({ type: AdminLoginDto })
  @ApiResponse({
    status: 201,
    description: 'Successful login, returns access token',
  })
  @ApiResponse({ status: 401, description: 'Invalid admin credentials' })
  @ApiResponse({ status: 429, description: 'Too many requests' })
  async login(@Body() dto: AdminLoginDto): Promise<{ access_token: string }> {
    const adminUsername = this.configService.get<string>('ADMIN_USERNAME');
    const adminPasswordHash =
      this.configService.get<string>('ADMIN_PASSWORD_HASH');

    if (!adminUsername || !adminPasswordHash) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    if (dto.username !== adminUsername) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    const isValid = await bcrypt.compare(dto.password, adminPasswordHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid admin credentials');
    }

    const token = this.jwtService.sign(
      { sub: adminUsername, type: 'admin' },
      {
        expiresIn:
          this.configService.get<string>('JWT_EXPIRES_IN') || '8h',
      },
    );

    return { access_token: token };
  }
}
