import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { SUPPORTED_RESUME_TEMPLATE_IDS, type ResumeTemplateId } from '../types/pdf-renderer.types';

export class RenderResumePdfDto {
  @ApiPropertyOptional({
    description:
      'Identificador do template suportado pelo renderer. Quando omitido, usa o padrão por plano (FREE=minimalist, CLASSIC/ELITE=harvard).',
    enum: SUPPORTED_RESUME_TEMPLATE_IDS,
    example: 'harvard',
  })
  @IsOptional()
  @IsString()
  @IsIn(SUPPORTED_RESUME_TEMPLATE_IDS)
  templateId?: ResumeTemplateId;

  @ApiPropertyOptional({
    description: 'Tempo de expiração da URL assinada em segundos.',
    minimum: 60,
    maximum: 3600,
  })
  @IsOptional()
  @IsInt()
  @Min(60)
  @Max(3600)
  expiresInSeconds?: number;
}
