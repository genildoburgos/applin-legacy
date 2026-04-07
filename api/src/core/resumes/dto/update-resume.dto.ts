import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateResumeDto {
  @ApiPropertyOptional({ type: Object })
  data?: Record<string, unknown>;

  @ApiPropertyOptional()
  jobDescription?: string;
}
