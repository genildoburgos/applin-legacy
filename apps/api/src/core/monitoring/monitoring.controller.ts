import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminAuthGuard } from '../auth/guard/admin-auth.guard';
import { MonitoringService } from './monitoring.service';
import { MonitoringResponseDto } from './dto/monitoring-response.dto';

@ApiTags('monitoring')
@Controller('admin/monitoring')
@UseGuards(AdminAuthGuard)
@ApiBearerAuth('JWT')
export class MonitoringController {
  constructor(private readonly monitoringService: MonitoringService) {}

  @Get()
  @ApiOperation({
    summary: 'Métricas do servidor em tempo real',
    description:
      'Retorna métricas de sistema (CPU, RAM, heap) e requisições HTTP (contadores, RPM, top endpoints). Apenas admins.',
  })
  @ApiResponse({
    status: 200,
    description: 'Métricas retornadas com sucesso',
    type: MonitoringResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  @ApiResponse({ status: 403, description: 'Acesso negado: role insuficiente' })
  async getMetrics(): Promise<MonitoringResponseDto> {
    return this.monitoringService.getSnapshot();
  }
}
