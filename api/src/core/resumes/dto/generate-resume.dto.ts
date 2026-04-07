import { ApiPropertyOptional } from '@nestjs/swagger';

export class GenerateResumeDto {
  @ApiPropertyOptional({
    description:
      'Candidate profile id. If omitted, backend uses authenticated user profile.',
  })
  candidateId?: string;

  @ApiPropertyOptional()
  jobDescription?: string;

  @ApiPropertyOptional({ type: Object })
  resumeData?: Record<string, unknown>;
}
