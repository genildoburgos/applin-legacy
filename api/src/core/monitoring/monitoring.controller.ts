import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { MonitoringService } from './monitoring.service';

@ApiTags('monitoring')
@Controller('monitoring')
export class MonitoringController {
  constructor(private readonly monitoring: MonitoringService) {}

  @Get('metrics')
  @ApiOperation({ summary: 'Obter métricas operacionais do sistema' })
  @ApiResponse({ status: 200, description: 'Snapshot de métricas e contadores das últimas 24 horas' })
  getMetrics() {
    return this.monitoring.getSnapshot();
  }
}
