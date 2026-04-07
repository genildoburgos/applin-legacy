import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

export class GenerateResumeDto {
  @ApiPropertyOptional({
    description:
      'Candidate profile id. If omitted, backend uses authenticated user profile.',
  })
  @IsOptional()
  @IsString()
  candidateId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  jobDescription?: string;

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  resumeData?: Record<string, unknown>;
}
