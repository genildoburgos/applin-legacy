import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsObject, IsOptional, IsString } from 'class-validator';

export class UpsertCandidateProfileDto {
  @ApiPropertyOptional({ example: 'John Doe' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description:
      'Dados ATS (extração ou manual): template_key, lang, experience (start_date/end_date), education (degree/institution), projects com stack[], certifications, etc. Normalizado ao salvar.',
    type: Object,
  })
  @IsOptional()
  @IsObject()
  masterData?: Record<string, unknown>;

  @ApiPropertyOptional({ example: 'john.doe@email.com' })
  @IsOptional()
  @IsEmail()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email?: string;

  @ApiPropertyOptional({ example: '+15550001111' })
  @IsOptional()
  @IsString()
  phoneE164?: string;

  @ApiPropertyOptional({ example: 'New York, US' })
  @IsOptional()
  @IsString()
  location?: string;
}
