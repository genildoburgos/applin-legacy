import { Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AuthGuard } from '../auth/guard/auth.guard';
import { RolesGuard } from '../auth/guard/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/entities/user-role.enum';
import { AdminNotificationsService } from './admin-notifications.service';
import { TelegramStatusResponseDto } from './dto/telegram-status-response.dto';
import { TelegramTestResponseDto } from './dto/telegram-test-response.dto';

@ApiTags('admin-notifications')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin/notifications/telegram')
export class AdminNotificationsController {
  constructor(
    private readonly adminNotificationsService: AdminNotificationsService,
  ) {}

  @Get('status')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @ApiOperation({ summary: 'Get Telegram notification status (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Telegram configuration status returned',
    type: TelegramStatusResponseDto,
  })
  getTelegramStatus(): TelegramStatusResponseDto {
    return this.adminNotificationsService.getTelegramStatus();
  }

  @Post('test')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Send Telegram test message (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Telegram test message sent',
    type: TelegramTestResponseDto,
  })
  sendTelegramTest(): Promise<TelegramTestResponseDto> {
    return this.adminNotificationsService.sendTelegramTest();
  }
}

