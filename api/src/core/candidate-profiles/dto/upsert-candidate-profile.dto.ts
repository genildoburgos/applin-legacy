import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, IsObject, IsOptional, IsString } from 'class-validator';

export class UpsertCandidateProfileDto {
  @ApiPropertyOptional({ example: 'John Doe' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Parsed profile data generated from CV extraction.',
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
