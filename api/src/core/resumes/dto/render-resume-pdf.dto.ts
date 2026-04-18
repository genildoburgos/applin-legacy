import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';
import {
  SUPPORTED_RESUME_TEMPLATE_IDS,
  type ResumeTemplateId,
} from '../../../infrastructure/renderer/types/pdf-renderer.types';

export class RenderResumePdfDto {
  @ApiPropertyOptional({
    description:
      'Identificador do template suportado. Quando omitido, usa o padrão por plano (FREE=minimalist, CLASSIC/ELITE=harvard).',
    enum: SUPPORTED_RESUME_TEMPLATE_IDS,
    example: 'harvard',
  })
  @IsOptional()
  @IsString()
  @IsIn(SUPPORTED_RESUME_TEMPLATE_IDS)
  templateId?: ResumeTemplateId;
}
