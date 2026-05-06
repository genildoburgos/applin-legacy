import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

export class GenerateResumeDto {
  @ApiPropertyOptional({
    description:
      'ID do perfil (candidate_profiles). Se omitido, usa o perfil do usuário autenticado.',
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
    description: 'Texto da vaga — obrigatório para otimização ATS.',
    maxLength: 8000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(8000, { message: 'jobDescription deve ter no máximo 8000 caracteres.' })
  jobDescription?: string;

  @ApiPropertyOptional({
    type: Object,
    description:
      'Sobrescreve temporariamente o masterData (mesmo schema ATS canônico: template_key (harvard|linkedin|professional|minimalist|modern), lang, experience com start_date/end_date, stack como array em projects, certifications, etc.). Omitir para usar apenas o perfil persistido.',
  })
  @IsOptional()
  @IsObject()
  resumeData?: Record<string, unknown>;
}
