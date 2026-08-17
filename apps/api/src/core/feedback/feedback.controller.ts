import { Controller, Post, Body, HttpCode, Logger } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { SubmitFeedbackDto } from './dto/submit-feedback.dto';

@ApiTags('feedback')
@Controller('feedback')
export class FeedbackController {
  private readonly logger = new Logger(FeedbackController.name);

  @Post()
  @HttpCode(201)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({ summary: 'Submit user feedback' })
  @ApiResponse({ status: 201, description: 'Feedback received' })
  submitFeedback(@Body() dto: SubmitFeedbackDto) {
    this.logger.log(JSON.stringify({ event: 'USER_FEEDBACK_RECEIVED', value: 1, type: dto.type }));

    return { success: true };
  }
}
