import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { GeneratePublicResumeDto } from './generate-public-resume.dto';

export class CreatePublicDraftDto extends GeneratePublicResumeDto {
  @ApiProperty({
    description:
      'Chave opaca que identifica de forma idempotente a criação do draft.',
    minLength: 16,
    maxLength: 128,
  })
  @IsString()
  @MinLength(16)
  @MaxLength(128)
  idempotencyKey: string;

  @IsOptional()
  @IsString()
  @MaxLength(128)
  extractionSourceHash?: string;
}
