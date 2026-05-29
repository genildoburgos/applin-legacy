import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString } from 'class-validator';
import { GenerateResumeFromFileDto } from './generate-resume-from-file.dto';

export class GeneratePublicResumeDto extends GenerateResumeFromFileDto {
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
}
