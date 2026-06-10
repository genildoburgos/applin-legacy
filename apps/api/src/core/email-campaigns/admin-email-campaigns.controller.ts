import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AdminAuthGuard } from '../auth/guard/admin-auth.guard';
import { EmailCampaignsService } from './email-campaigns.service';
import { EmailCampaignStatsDto } from './dto/email-campaign-stats.dto';
import { EmailCampaignRecord } from './entities/email-campaign-record.entity';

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

  @Get('list')
  @Throttle({ default: { limit: 30, ttl: 60000 } })
  @ApiOperation({ summary: 'Listar registros de campanhas de e-mail com paginação cursor-based' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Máximo de registros por página (padrão: 50, máx: 100)' })
  @ApiQuery({ name: 'cursor', required: false, type: String, description: 'Cursor opaco de paginação (base64 do LastEvaluatedKey)' })
  @ApiResponse({
    status: 200,
    description: 'Lista de registros retornada com sucesso.',
  })
  async listRecent(
    @Query('limit') limitParam?: string,
    @Query('cursor') cursor?: string,
  ): Promise<{ items: Partial<EmailCampaignRecord>[]; cursor: string | null }> {
    const limit = Math.min(Math.max(parseInt(limitParam ?? '50', 10) || 50, 1), 100);
    return this.emailCampaignsService.listRecent(limit, cursor);
  }
}
