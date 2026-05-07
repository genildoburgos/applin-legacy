import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  JOB_DESCRIPTION_MAX_LENGTH_MESSAGE,
  MAX_JOB_DESCRIPTION_LENGTH,
} from '../resume-validation.constants';

export class GenerateResumeDto {
  @ApiPropertyOptional({
    description:
      'ID do perfil (candidate_profiles). Se omitido, usa o perfil do usuario autenticado.',
  })
  @IsOptional()
  @IsString()
  candidateId?: string;

  @ApiProperty({
    description:
      'Idioma alvo do JSON otimizado e das labels do PDF (pt | en | es).',
    enum: ['pt', 'en', 'es'],
  })
  @IsString()
  @IsIn(['pt', 'en', 'es'])
  targetLanguage: 'pt' | 'en' | 'es';

  @ApiPropertyOptional({
    description: 'Texto da vaga - obrigatorio para otimizacao ATS.',
    maxLength: MAX_JOB_DESCRIPTION_LENGTH,
  })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_JOB_DESCRIPTION_LENGTH, {
    message: JOB_DESCRIPTION_MAX_LENGTH_MESSAGE,
  })
  jobDescription?: string;

  @ApiPropertyOptional({
    type: Object,
    description:
      'Sobrescreve temporariamente o masterData (mesmo schema ATS canonico: template_key (harvard|linkedin|professional|minimalist|modern), lang, experience com start_date/end_date, stack como array em projects, certifications, etc.). Omitir para usar apenas o perfil persistido.',
  })
  @IsOptional()
  @IsObject()
  resumeData?: Record<string, unknown>;
}
