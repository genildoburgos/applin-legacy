import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';
import {
  JOB_DESCRIPTION_MAX_LENGTH_MESSAGE,
  MAX_JOB_DESCRIPTION_LENGTH,
} from '../resume-validation.constants';

export class GeneratePublicResumeDto {
  @ApiPropertyOptional({ description: 'Origem do currículo.', enum: ['upload', 'old_resume', 'from_scratch'] })
  @IsOptional()
  @IsString()
  @IsIn(['upload', 'old_resume', 'from_scratch'])
  sourceType?: 'upload' | 'old_resume' | 'from_scratch';

  @ApiPropertyOptional({
    description: 'Texto colado do currículo. Omitir se usar file.',
    maxLength: 10000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(10000, { message: 'rawText deve ter no maximo 10000 caracteres.' })
  rawText?: string;

  @ApiPropertyOptional({ description: 'Arquivo do currículo em base64. O processamento ocorre somente após o pagamento.' })
  @IsOptional()
  @IsString()
  @MaxLength(7000000, { message: 'fileBase64 excede o limite permitido.' })
  fileBase64?: string;

  @ApiPropertyOptional({ description: 'Tipo MIME do arquivo enviado.' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  fileMimeType?: string;

  @ApiPropertyOptional({ description: 'Dados estruturados do currículo criado do zero, em JSON.' })
  @IsOptional()
  @IsString()
  @MaxLength(30000, { message: 'structuredResumeData deve ter no maximo 30000 caracteres.' })
  structuredResumeData?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(120)
  profession?: string;

  @ApiPropertyOptional({ enum: ['working_change', 'unemployed', 'returning', 'first_job'] })
  @IsOptional()
  @IsString()
  @IsIn(['working_change', 'unemployed', 'returning', 'first_job'])
  situation?: string;

  @ApiPropertyOptional({ enum: ['formal', 'self_employed', 'odd_jobs', 'mixed', 'new_area'] })
  @IsOptional()
  @IsString()
  @IsIn(['formal', 'self_employed', 'odd_jobs', 'mixed', 'new_area'])
  experienceType?: string;

  @ApiPropertyOptional({ enum: ['new', 'old', 'none'] })
  @IsOptional()
  @IsString()
  @IsIn(['new', 'old', 'none'])
  resumeStatus?: string;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  hasJob?: boolean;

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
    description: 'Idioma alvo do resumo.',
    default: 'pt',
    enum: ['pt', 'en', 'es'],
  })
  @IsOptional()
  @IsString()
  @IsIn(['pt', 'en', 'es'])
  targetLanguage: 'pt' | 'en' | 'es' = 'pt';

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

  @ApiPropertyOptional({
    description: 'Consentimento LGPD para e-mail de recuperação',
    type: Boolean,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  consentGiven?: boolean;

  @ApiPropertyOptional({
    description: 'Snapshot JSON de atribuição firstTouch/lastTouch capturado no frontend.',
  })
  @IsOptional()
  @IsString()
  attribution?: string;

  @ApiPropertyOptional({
    description: 'ID da pre-extracao temporaria.',
  })
  @IsOptional()
  @IsString()
  extractionId?: string;

  @ApiPropertyOptional({
    description: 'Token opaco da pre-extracao temporaria.',
  })
  @IsOptional()
  @IsString()
  extractionToken?: string;
}
