import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class StartResumeExtractionDto {
  @ApiPropertyOptional({
    description: 'Texto do currículo já extraído no cliente.',
    maxLength: 10000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(10000, { message: 'rawText deve ter no maximo 10000 caracteres.' })
  rawText?: string;

  @ApiProperty({
    description: 'Idioma alvo do currículo final.',
    enum: ['pt', 'en', 'es'],
  })
  @IsString()
  @IsIn(['pt', 'en', 'es'])
  targetLanguage: 'pt' | 'en' | 'es';

  @ApiPropertyOptional({
    description: 'Idioma de origem estimado para OCR ou texto.',
    enum: ['pt', 'en', 'es'],
  })
  @IsOptional()
  @IsString()
  @IsIn(['pt', 'en', 'es'])
  sourceLanguage?: 'pt' | 'en' | 'es';

  @ApiPropertyOptional({
    description: 'Tipo original quando rawText veio de OCR de imagem.',
    enum: ['png', 'jpg', 'jpeg'],
  })
  @IsOptional()
  @IsString()
  @IsIn(['png', 'jpg', 'jpeg'])
  sourceType?: 'png' | 'jpg' | 'jpeg';
}
