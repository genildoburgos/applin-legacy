import { Controller, Post, Body, UseGuards, Req, HttpCode } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { AuthGuard } from '../auth/guard/auth.guard';
import { TelegramService } from '../../infrastructure/telegram/telegram.service';
import { SubmitFeedbackDto } from './dto/submit-feedback.dto';

@ApiTags('feedback')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard)
@Controller('feedback')
export class FeedbackController {
  constructor(private readonly telegramService: TelegramService) {}

  @Post()
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Submit user feedback' })
  @ApiResponse({ status: 200, description: 'Feedback received' })
  async submitFeedback(
    @Req() req: Request,
    @Body() dto: SubmitFeedbackDto,
  ) {
    const authUser = req.user as { id: string; email?: string };

    await this.telegramService.sendUserFeedback({
      type: dto.type,
      message: dto.message,
      userId: authUser?.id,
      userEmail: authUser?.email,
    });

    return { success: true };
  }
}
