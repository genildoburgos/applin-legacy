import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

export class CreateResumeDto {
  @ApiProperty({
    description: 'ID do candidate_profiles (perfil) ao qual a variante pertence.',
  })
  @IsString()
  candidateId: string;

  @ApiProperty({
    type: Object,
    description:
      'Snapshot manual do currículo (JSON ATS). Para fluxo com IA, prefira POST /resumes/generate.',
  })
  @IsObject()
  data: Record<string, unknown>;

  @ApiPropertyOptional({
    description: 'Descrição da vaga associada a esta variante (opcional).',
  })
  @IsOptional()
  @IsString()
  jobDescription?: string;
}
