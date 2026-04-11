import { ApiProperty } from '@nestjs/swagger';

export class RenderResumePdfResponseDto {
  @ApiProperty({ example: 'resume-123' })
  resumeId!: string;

  @ApiProperty({
    example:
      'https://bucket.s3.amazonaws.com/resumes/generated/candidate-123/resume-123.pdf?X-Amz-Signature=...',
    description: 'Presigned URL para download do PDF gerado.',
  })
  downloadUrl!: string;
}