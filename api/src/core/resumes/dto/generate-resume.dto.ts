import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

export class GenerateResumeDto {
  @ApiPropertyOptional({
    description:
      'ID do perfil (candidate_profiles). Se omitido, usa o perfil do usuário autenticado.',
  })
  @IsOptional()
  @IsString()
  candidateId?: string;

  @ApiPropertyOptional({
    description: 'Texto da vaga — obrigatório para otimização ATS.',
  })
  @IsOptional()
  @IsString()
  jobDescription?: string;

  @ApiPropertyOptional({
    type: Object,
    description:
      'Legado: sobrescreve masterData do perfil. Omitir para usar apenas dados persistidos no backend.',
  })
  @IsOptional()
  @IsObject()
  resumeData?: Record<string, unknown>;
}
