import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  JOB_DESCRIPTION_MAX_LENGTH_MESSAGE,
  MAX_JOB_DESCRIPTION_LENGTH,
} from '../resume-validation.constants';

export class GenerateResumeFromFileDto {
  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'PDF ou DOCX (ate 5MB). Omitir se usar rawText.',
  })
  @IsOptional()
  file?: Express.Multer.File;

  @ApiPropertyOptional({
    description: 'Texto colado do curriculo. Omitir se usar file.',
    maxLength: 10000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(10000, { message: 'rawText deve ter no maximo 10000 caracteres.' })
  rawText?: string;

  @ApiProperty({
    description: 'Descricao da vaga para otimizacao ATS.',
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
}
