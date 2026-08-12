import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString, MaxLength, MinLength } from 'class-validator';

export class FinalizePublicDraftDto {
  @ApiProperty({
    description:
      'Chave opaca que identifica de forma idempotente a finalização.',
    minLength: 16,
    maxLength: 128,
  })
  @IsString()
  @MinLength(16)
  @MaxLength(128)
  idempotencyKey: string;

  @ApiProperty({
    description:
      'Esta fundação gera somente a experiência gratuita, sem billing.',
    enum: ['FREE', 'PDF_ONLY', 'COMPLETE'],
    default: 'FREE',
  })
  @IsString()
  @IsIn(['FREE', 'PDF_ONLY', 'COMPLETE'])
  intent: 'FREE' | 'PDF_ONLY' | 'COMPLETE';
}
