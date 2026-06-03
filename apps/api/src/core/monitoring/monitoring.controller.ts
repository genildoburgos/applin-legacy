import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminAuthGuard } from '../auth/guard/admin-auth.guard';
import { MonitoringService } from './monitoring.service';
import { MonitoringResponseDto } from './dto/monitoring-response.dto';
import { AiGatewayService } from '../../infrastructure/ai/ai-gateway.service';

@ApiTags('monitoring')
@Controller('admin/monitoring')
@UseGuards(AdminAuthGuard)
@ApiBearerAuth('JWT')
export class MonitoringController {
  private lastDiagnosticResult: any = null;
  private lastDiagnosticTime = 0;

  constructor(
    private readonly monitoringService: MonitoringService,
    private readonly aiGatewayService: AiGatewayService,
  ) {}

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

  @Get('ai')
  @ApiOperation({
    summary: 'Obtém status do gateway de IA e métricas de modelos',
    description: 'Retorna a distribuição de uso/erros por modelo e o status das chaves de API.',
  })
  async getAiStatus() {
    const snapshot = await this.monitoringService.getSnapshot();
    const gatewayStatus = this.aiGatewayService.getGatewayStatus();
    return {
      byModel: snapshot.ai.byModel,
      gatewayStatus,
      lastDiagnostics: this.lastDiagnosticResult,
    };
  }

  @Post('ai/diagnostics')
  @ApiOperation({
    summary: 'Executa diagnóstico de acesso das chaves de API Gemini',
    description: 'Chama a API do Gemini com cada chave e testa listModels e geração de conteúdo.',
  })
  async runDiagnostics() {
    const now = Date.now();
    if (this.lastDiagnosticResult && now - this.lastDiagnosticTime < 60_000) {
      return this.lastDiagnosticResult;
    }
    const result = await this.aiGatewayService.runAccessDiagnostics('optimize');
    this.lastDiagnosticResult = result;
    this.lastDiagnosticTime = now;
    return result;
  }
}
