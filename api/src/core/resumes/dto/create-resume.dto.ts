import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

export class CreateResumeDto {
  @ApiProperty()
  @IsString()
  candidateId: string;

  @ApiProperty({ type: Object })
  @IsObject()
  data: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  jobDescription?: string;
}
