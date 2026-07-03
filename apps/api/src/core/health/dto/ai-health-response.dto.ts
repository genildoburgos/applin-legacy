import { ApiProperty } from '@nestjs/swagger';
import type { AiFailureCategory } from '../../../infrastructure/ai/ai-gateway.service';

class AiHealthListModelsDto {
  @ApiProperty({ example: true })
  ok: boolean;

  @ApiProperty({ example: 200, required: false })
  statusCode?: number;

  @ApiProperty({ example: '', required: false })
  error?: string;
}

class AiHealthGenerateProbeDto {
  @ApiProperty({ example: true })
  ok: boolean;

  @ApiProperty({ example: 'gemini-2.5-flash', required: false })
  model?: string;

  @ApiProperty({
    example: 'RATE_LIMIT',
    enum: ['API_KEY_FORBIDDEN', 'RATE_LIMIT', 'MODEL_NOT_FOUND', 'TIMEOUT', 'UNKNOWN'],
    required: false,
  })
  category?: AiFailureCategory;

  @ApiProperty({ example: '', required: false })
  error?: string;
}

class AiHealthKeyResultDto {
  @ApiProperty({ example: 0 })
  keyIndex: number;

  @ApiProperty({ example: '***A1B2' })
  keyHint: string;

  @ApiProperty({ type: AiHealthListModelsDto })
  listModels: AiHealthListModelsDto;

  @ApiProperty({ type: AiHealthGenerateProbeDto })
  generateProbe: AiHealthGenerateProbeDto;
}

class AiHealthSummaryDto {
  @ApiProperty({ example: 3 })
  totalKeys: number;

  @ApiProperty({ example: 2 })
  keysWithListModelsOk: number;

  @ApiProperty({ example: 2 })
  keysWithGenerateProbeOk: number;
}

export class AiHealthResponseDto {
  @ApiProperty({ example: 'degraded', enum: ['ok', 'degraded', 'down'] })
  status: 'ok' | 'degraded' | 'down';

  @ApiProperty({ example: '2026-04-29T04:20:00.000Z' })
  timestamp: string;

  @ApiProperty({ example: 'optimize', enum: ['extract', 'optimize', 'optimize_and_analyze', 'analysis'] })
  operation: 'extract' | 'optimize' | 'optimize_and_analyze' | 'analysis';

  @ApiProperty({ type: [String], example: ['gemini-2.5-flash', 'gemini-2.5-flash-lite'] })
  models: string[];

  @ApiProperty({ type: AiHealthSummaryDto })
  summary: AiHealthSummaryDto;

  @ApiProperty({ type: [AiHealthKeyResultDto] })
  keys: AiHealthKeyResultDto[];

  @ApiProperty({
    description: 'Indica se a resposta veio do cache local para reduzir carga.',
    example: true,
  })
  cached: boolean;
}
