import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AdminAuthGuard } from '../auth/guard/admin-auth.guard';
import { EmailCampaignsService } from './email-campaigns.service';
import { EmailCampaignStatsDto } from './dto/email-campaign-stats.dto';

@ApiTags('admin-email-campaigns')
@ApiBearerAuth('JWT')
@UseGuards(AdminAuthGuard)
@Controller('admin/email-campaigns')
export class AdminEmailCampaignsController {
  constructor(
    private readonly emailCampaignsService: EmailCampaignsService,
  ) {}

  @Get('stats')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @ApiOperation({ summary: 'Obter estatísticas agregadas das campanhas de e-mail de recuperação' })
  @ApiResponse({
    status: 200,
    description: 'Estatísticas recuperadas com sucesso.',
    type: EmailCampaignStatsDto,
  })
  async getStats(): Promise<EmailCampaignStatsDto> {
    return this.emailCampaignsService.getStats();
  }
}
