import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsObject, IsOptional, IsString } from 'class-validator';

export class CreateResumeDto {
  @ApiProperty({
    description: 'ID do candidate_profiles (perfil) ao qual a variante pertence.',
  })
  @IsString()
  candidateId: string;

  @ApiProperty({
    type: Object,
    description:
      'Snapshot do currículo (JSON ATS canônico). Campos raiz: template_key (harvard|linkedin|professional|minimalist|minimalist-free|modern), lang (pt|en|es), name, title, contatos, summary, skills[], experience[] (role, company, location, start_date, end_date, bullets), education[] (degree, institution, location, start_date, end_date, description), certifications[], projects[] (title, stack[] string, bullets, links), languages[]. Payloads legados (date única, stack string) são normalizados ao salvar.',
  })
  @IsObject()
  data: Record<string, unknown>;

  @ApiPropertyOptional({
    description: 'Descrição da vaga associada a esta variante (opcional).',
  })
  @IsOptional()
  @IsString()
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
