import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { HealthResponseDto } from './dto/health-response.dto';
import { HealthService } from './health.service';
import { AdminAuthGuard } from '../auth/guard/admin-auth.guard';
import { AiHealthResponseDto } from './dto/ai-health-response.dto';

@ApiTags('health')
@Controller()
export class HealthController {
  constructor(private readonly healthService: HealthService) { }

  @Get('health')
  @SkipThrottle()
  @ApiOperation({
    summary: 'Health check publico da aplicacao e conectividade com DynamoDB',
  })
  @ApiResponse({
    status: 200,
    description: 'Saude da aplicacao retornada com sucesso',
    type: HealthResponseDto,
  })
  async getHealth(): Promise<HealthResponseDto> {
    return this.healthService.getHealth();
  }

  @UseGuards(AdminAuthGuard)
  @ApiBearerAuth('JWT')
  @Get('health/ai')
  @ApiOperation({
    summary: 'Diagnóstico de acesso AI por chave (models.list + generateContent)',
  })
  @ApiQuery({
    name: 'operation',
    required: false,
    enum: ['extract', 'optimize'],
    description: 'Operation para montar a hierarquia de modelos.',
  })
  @ApiResponse({
    status: 200,
    description: 'Diagnóstico de conectividade AI por chave retornado com sucesso',
    type: AiHealthResponseDto,
  })
  async getAiHealth(
    @Query('operation') operation?: 'extract' | 'optimize',
  ): Promise<AiHealthResponseDto> {
    const normalizedOperation = operation === 'extract' ? 'extract' : 'optimize';
    return this.healthService.getAiHealth(normalizedOperation);
  }
}
