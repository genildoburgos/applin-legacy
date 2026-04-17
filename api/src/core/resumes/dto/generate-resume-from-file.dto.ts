import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class GenerateResumeFromFileDto {
  @ApiPropertyOptional({
    type: 'string',
    format: 'binary',
    description: 'PDF ou DOCX (até 5MB). Omitir se usar rawText.',
  })
  @IsOptional()
  file?: Express.Multer.File;

  @ApiPropertyOptional({
    description: 'Texto colado do currículo. Omitir se usar file.',
    maxLength: 10000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(10000, { message: 'rawText deve ter no máximo 10000 caracteres.' })
  rawText?: string;

  @ApiProperty({
    description: 'Descrição da vaga para otimização ATS.',
    maxLength: 4000,
  })
  @IsString()
  @MaxLength(4000, { message: 'jobDescription deve ter no máximo 4000 caracteres.' })
  jobDescription: string;

  @ApiProperty({
    description: 'Idioma alvo do resumo (pt | en | es).',
    enum: ['pt', 'en', 'es'],
  })
  @IsString()
  @IsIn(['pt', 'en', 'es'])
  targetLanguage: 'pt' | 'en' | 'es';
}
