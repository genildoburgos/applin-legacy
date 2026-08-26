import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import type { PlanId } from '../catalog/plan.catalog';

/**
 * Payload completo do endpoint manual de teste do Kit de Candidatura.
 * O endpoint aceita este DTO como multipart/form-data junto com o campo file.
 */
export class TestKitCandidateDto {
  @ApiProperty({ example: 'candidato@exemplo.com', description: 'Destino do e-mail com os materiais gerados.' })
  @IsEmail()
  email!: string;

  @ApiPropertyOptional({
    example: 'Desenvolvedor Backend Sênior\nExperiência com Node.js, NestJS e AWS...',
    description: 'Texto do currículo. Use este campo quando não enviar um arquivo.',
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  rawText?: string;

  @ApiPropertyOptional({
    example: 'Buscamos uma pessoa desenvolvedora backend com Node.js, TypeScript, AWS e experiência com microsserviços.',
    description: 'Descrição da vaga usada na adaptação e na análise ATS.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(8000)
  jobDescription?: string;

  @ApiProperty({ enum: ['pt', 'en', 'es'], default: 'pt', example: 'pt' })
  @IsIn(['pt', 'en', 'es'])
  targetLanguage: 'pt' | 'en' | 'es' = 'pt';

  @ApiPropertyOptional({
    enum: ['RESUME_OPTIMIZATION', 'RESUME_PDF', 'RESUME_ADAPTATION', 'COVER_LETTER', 'APPLICATION_MATERIALS', 'INTERVIEW_PREPARATION', 'APPLICATION_KIT', 'INTERVIEW_KIT'],
    default: 'APPLICATION_KIT',
    description: 'Produto do catálogo a ser gerado e enviado por e-mail. Use para testar serviços individuais ou kits.',
  })
  @IsOptional()
  @IsIn(['RESUME_OPTIMIZATION', 'RESUME_PDF', 'RESUME_ADAPTATION', 'COVER_LETTER', 'APPLICATION_MATERIALS', 'INTERVIEW_PREPARATION', 'APPLICATION_KIT', 'INTERVIEW_KIT'])
  productId?: PlanId;

  @ApiPropertyOptional({
    enum: ['CURRICULUM_PRO', 'APPLICATION_KIT', 'INTERVIEW_KIT'],
    default: 'APPLICATION_KIT',
    example: 'APPLICATION_KIT',
    description: 'Plano que define os materiais gerados e enviados no e-mail.',
  })
  @IsOptional()
  @IsIn(['CURRICULUM_PRO', 'APPLICATION_KIT', 'INTERVIEW_KIT'])
  planId?: PlanId;
}
