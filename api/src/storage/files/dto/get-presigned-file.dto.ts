import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetPresignedFileDto {
  @ApiPropertyOptional({
    enum: ['resume', 'candidate-profile'],
    description: 'Domain source used to resolve file ownership and S3 key.',
  })
  source?: 'resume' | 'candidate-profile';
}
