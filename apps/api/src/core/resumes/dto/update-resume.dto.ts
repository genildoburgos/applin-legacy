import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  JOB_DESCRIPTION_MAX_LENGTH_MESSAGE,
  MAX_JOB_DESCRIPTION_LENGTH,
} from '../resume-validation.constants';

export class UpdateResumeDto {
  @ApiPropertyOptional({
    type: Object,
    description:
      'Snapshot ATS Harvard (template_key, lang, experience com start_date/end_date, projects.stack[], certifications, etc.). Normalizado ao salvar.',
  })
  @IsOptional()
  @IsObject()
  data?: Record<string, unknown>;

  @ApiPropertyOptional({ maxLength: MAX_JOB_DESCRIPTION_LENGTH })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_JOB_DESCRIPTION_LENGTH, {
    message: JOB_DESCRIPTION_MAX_LENGTH_MESSAGE,
  })
  jobDescription?: string;

  @ApiPropertyOptional({
    description: 'Idioma alvo para re-renderizacao do PDF.',
    enum: ['pt', 'en', 'es'],
  })
  @IsOptional()
  @IsString()
  @IsIn(['pt', 'en', 'es'])
  targetLanguage?: 'pt' | 'en' | 'es';
}
