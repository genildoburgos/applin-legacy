import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsObject, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateResumeDto {
  @ApiProperty({
    type: Object,
    description:
      'Snapshot do currículo (JSON ATS canônico). Campos raiz: template_key (harvard|linkedin|professional|minimalist|modern), lang (pt|en|es), name, title, contatos, summary, skills[], experience[] (role, company, location, start_date, end_date, bullets), education[] (degree, institution, location, start_date, end_date, description), certifications[], projects[] (title, stack[] string, bullets, links), languages[]. Payloads legados (date única, stack string) são normalizados ao salvar.',
  })
  @IsObject()
  data: Record<string, unknown>;

  @ApiPropertyOptional({
    description: 'Descrição da vaga associada a esta variante (opcional).',
    maxLength: 4000,
  })
  @IsOptional()
  @IsString()
  @MaxLength(4000, { message: 'jobDescription deve ter no máximo 4000 caracteres.' })
  jobDescription?: string;

  @ApiPropertyOptional({
    description: 'Idioma alvo (PDF/variante). Padrão: pt.',
    enum: ['pt', 'en', 'es'],
  })
  @IsOptional()
  @IsString()
  @IsIn(['pt', 'en', 'es'])
  targetLanguage?: 'pt' | 'en' | 'es';
}
