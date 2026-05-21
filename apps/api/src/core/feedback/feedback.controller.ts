import { Controller, Post, Body, HttpCode } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { TelegramService } from '../../infrastructure/telegram/telegram.service';
import { SubmitFeedbackDto } from './dto/submit-feedback.dto';

@ApiTags('feedback')
@Controller('feedback')
export class FeedbackController {
  constructor(private readonly telegramService: TelegramService) {}

  @Post()
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Submit user feedback' })
  @ApiResponse({ status: 200, description: 'Feedback received' })
  async submitFeedback(
    @Body() dto: SubmitFeedbackDto,
  ) {
    await this.telegramService.sendUserFeedback({
      type: dto.type,
      message: dto.message,
      userId: dto.userId,
      userEmail: dto.userEmail,
    });

    return { success: true };
  }
}
