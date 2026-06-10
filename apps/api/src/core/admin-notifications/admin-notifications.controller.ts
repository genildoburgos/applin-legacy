import { Body, Controller, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AdminAuthGuard } from '../auth/guard/admin-auth.guard';
import { AdminNotificationsService } from './admin-notifications.service';
import { TelegramStatusResponseDto } from './dto/telegram-status-response.dto';
import { TelegramTestResponseDto } from './dto/telegram-test-response.dto';
import { EmailTestRequestDto } from './dto/email-test-request.dto';
import { EmailTestResponseDto } from './dto/email-test-response.dto';

@ApiTags('admin-notifications')
@ApiBearerAuth('JWT')
@UseGuards(AdminAuthGuard)
@Controller('admin/notifications')
export class AdminNotificationsController {
  constructor(
    private readonly adminNotificationsService: AdminNotificationsService,
  ) {}

  @Get('telegram/status')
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

  @Post('telegram/test')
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

  @Post('email/test')
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Send an email test message (admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Email test message sent',
    type: EmailTestResponseDto,
  })
  sendEmailTest(
    @Body() body: EmailTestRequestDto,
  ): Promise<EmailTestResponseDto> {
    return this.adminNotificationsService.sendEmailTest(body.email);
  }
}

