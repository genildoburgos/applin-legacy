import { Controller, Post, Body, ValidationPipe } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { EmailCampaignsService } from './email-campaigns.service';
import { CampaignInteractionDto } from './dto/campaign-interaction.dto';

@ApiTags('email-campaigns')
@Controller('email-campaigns')
export class EmailCampaignsController {
  constructor(
    private readonly emailCampaignsService: EmailCampaignsService,
  ) {}

  @Post('interact')
  @ApiOperation({ summary: 'Registrar interação/feedback do cliente na campanha de e-mail' })
  @ApiResponse({ status: 201, description: 'Interação registrada com sucesso.' })
  async interact(
    @Body(new ValidationPipe({ transform: true, whitelist: true }))
    body: CampaignInteractionDto,
  ): Promise<{ success: boolean }> {
    await this.emailCampaignsService.registerInteraction(
      body.campaignId,
      body.answer,
      body.reason,
    );
    return { success: true };
  }
}
