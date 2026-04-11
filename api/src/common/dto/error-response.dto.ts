import { ApiProperty } from '@nestjs/swagger';

export class ErrorResponseDto {
  @ApiProperty({ example: '2026-04-11T19:54:58.000Z' })
  timestamp!: string;

  @ApiProperty({ example: '/renderer/resume/abc123/pdf' })
  path!: string;

  @ApiProperty({ example: 404 })
  statusCode!: number;

  @ApiProperty({ example: 'NOT_FOUND' })
  errorCode!: string;

  @ApiProperty({ example: 'Perfil de candidato não encontrado.' })
  message!: string;

  @ApiProperty({ example: '0cf881f1-8ec1-4bc5-9aa8-b68ce1f2abec' })
  requestId!: string;
}