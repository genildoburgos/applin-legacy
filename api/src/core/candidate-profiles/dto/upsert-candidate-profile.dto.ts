import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UpsertCandidateProfileDto {
  @ApiPropertyOptional({ example: 'John Doe' })
  name?: string;

  @ApiPropertyOptional({
    description: 'Parsed profile data generated from CV extraction.',
    type: Object,
  })
  masterData?: Record<string, unknown>;

  @ApiPropertyOptional({ example: 'john.doe@email.com' })
  email?: string;

  @ApiPropertyOptional({ example: '+15550001111' })
  phoneE164?: string;

  @ApiPropertyOptional({ example: 'New York, US' })
  location?: string;
}
