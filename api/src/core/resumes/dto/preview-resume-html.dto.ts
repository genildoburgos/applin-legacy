import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsObject, IsOptional } from 'class-validator';

export class PreviewResumeHtmlDto {
  @ApiPropertyOptional({
    description: 'Template alvo para preview.',
    enum: ['harvard', 'linkedin', 'professional', 'minimalist', 'modern'],
  })
  @IsOptional()
  @IsIn(['harvard', 'linkedin', 'professional', 'minimalist', 'modern'])
  templateId?: 'harvard' | 'linkedin' | 'professional' | 'minimalist' | 'modern';

  @ApiPropertyOptional({
    description:
      'Snapshot opcional do resume.data para preview sem persistência. Quando omitido, usa dados persistidos.',
    type: Object,
  })
  @IsOptional()
  @IsObject()
  resumeData?: Record<string, unknown>;
}

