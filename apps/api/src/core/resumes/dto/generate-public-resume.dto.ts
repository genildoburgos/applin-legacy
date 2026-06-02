import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  JOB_DESCRIPTION_MAX_LENGTH_MESSAGE,
  MAX_JOB_DESCRIPTION_LENGTH,
} from '../resume-validation.constants';

export class GeneratePublicResumeDto {
  @ApiPropertyOptional({
    description: 'Texto colado do currículo. Omitir se usar file.',
    maxLength: 10000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(10000, { message: 'rawText deve ter no maximo 10000 caracteres.' })
  rawText?: string;

  @ApiProperty({
    description: 'Descrição da vaga para otimização ATS.',
    maxLength: MAX_JOB_DESCRIPTION_LENGTH,
  })
  @IsString()
  @MaxLength(MAX_JOB_DESCRIPTION_LENGTH, {
    message: JOB_DESCRIPTION_MAX_LENGTH_MESSAGE,
  })
  jobDescription: string;

  @ApiProperty({
    description: 'Idioma alvo do resumo (pt | en | es).',
    enum: ['pt', 'en', 'es'],
  })
  @IsString()
  @IsIn(['pt', 'en', 'es'])
  targetLanguage: 'pt' | 'en' | 'es';

  @ApiProperty({
    example: 'user@email.com',
    description: 'Email do candidato no fluxo publico.',
  })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({
    description: 'Template selecionado no frontend (nao obrigatorio no backend).',
  })
  @IsOptional()
  @IsString()
  selectedTemplate?: string;
}
