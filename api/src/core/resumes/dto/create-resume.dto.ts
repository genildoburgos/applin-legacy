import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateResumeDto {
  @ApiProperty()
  candidateId: string;

  @ApiProperty({ type: Object })
  data: Record<string, unknown>;

  @ApiPropertyOptional()
  jobDescription?: string;
}
