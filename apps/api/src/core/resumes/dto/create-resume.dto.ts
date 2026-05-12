import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  JOB_DESCRIPTION_MAX_LENGTH_MESSAGE,
  MAX_JOB_DESCRIPTION_LENGTH,
} from '../resume-validation.constants';

export class CreateResumeDto {
  @ApiProperty({
    type: Object,
    description:
      'Snapshot do curriculo (JSON ATS canonico). Campos raiz: template_key (harvard|linkedin|professional|minimalist|modern), lang (pt|en|es), name, title, contatos, summary, skills[], experience[] (role, company, location, start_date, end_date, bullets), education[] (degree, institution, location, start_date, end_date, description), certifications[], projects[] (title, stack[] string, bullets, links), languages[]. Payloads legados (date unica, stack string) sao normalizados ao salvar.',
  })
  @IsObject()
  data: Record<string, unknown>;

  @ApiPropertyOptional({
    description: 'Descricao da vaga associada a esta variante (opcional).',
    maxLength: MAX_JOB_DESCRIPTION_LENGTH,
  })
  @IsOptional()
  @IsString()
  @MaxLength(MAX_JOB_DESCRIPTION_LENGTH, {
    message: JOB_DESCRIPTION_MAX_LENGTH_MESSAGE,
  })
  jobDescription?: string;

  @ApiPropertyOptional({
    description: 'Idioma alvo (PDF/variante). Padrao: pt.',
    enum: ['pt', 'en', 'es'],
  })
  @IsOptional()
  @IsString()
  @IsIn(['pt', 'en', 'es'])
  targetLanguage?: 'pt' | 'en' | 'es';
}
