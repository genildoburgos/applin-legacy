import { ApiProperty } from '@nestjs/swagger';

class HealthDependencyStatusDto {
  @ApiProperty({ example: 'up', enum: ['up', 'down'] })
  status: 'up' | 'down';

  @ApiProperty({ example: 12, nullable: true })
  latencyMs: number | null;
}

export class HealthResponseDto {
  @ApiProperty({ example: 'ok', enum: ['ok', 'degraded'] })
  status: 'ok' | 'degraded';

  @ApiProperty({ example: '2026-04-14T15:20:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: '1.0.0' })
  version: string;

  @ApiProperty({ type: HealthDependencyStatusDto })
  dynamodb: HealthDependencyStatusDto;

  @ApiProperty({
    description: 'Indica se a resposta veio do cache local para reduzir carga.',
    example: true,
  })
  cached: boolean;
}
