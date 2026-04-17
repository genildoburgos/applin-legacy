import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

export class UpdateResumeDto {
  @ApiPropertyOptional({
    type: Object,
    description:
      'Snapshot ATS Harvard (template_key, lang, experience com start_date/end_date, projects.stack[], certifications, etc.). Normalizado ao salvar.',
  })
  @IsOptional()
  @IsObject()
  data?: Record<string, unknown>;

  @ApiPropertyOptional({ maxLength: 4000 })
  @IsOptional()
  @IsString()
  @MaxLength(4000, { message: 'jobDescription deve ter no máximo 4000 caracteres.' })
  jobDescription?: string;

  @ApiPropertyOptional({
    description: 'Idioma alvo para re-renderização do PDF.',
    enum: ['pt', 'en', 'es'],
  })
  @IsOptional()
  @IsString()
  @IsIn(['pt', 'en', 'es'])
  targetLanguage?: 'pt' | 'en' | 'es';
}
