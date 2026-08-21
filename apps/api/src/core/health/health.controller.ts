import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { HealthResponseDto } from './dto/health-response.dto';
import { HealthService } from './health.service';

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

}
