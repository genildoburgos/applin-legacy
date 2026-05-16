import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class RecentOperationalEventResponseDto {
  @ApiProperty({ example: '2026-05-15T15:12:00.000Z' })
  timestamp!: string;

  @ApiProperty({ example: 'HTTP_EXCEPTION' })
  event!: string;

  @ApiProperty({ enum: ['info', 'warn', 'error'] })
  level!: 'info' | 'warn' | 'error';

  @ApiProperty({ example: 'INTERNAL_ERROR: Internal server error' })
  message!: string;

  @ApiPropertyOptional({ example: 'req_abc123' })
  requestId?: string;

  @ApiPropertyOptional({ example: 'usr_12345' })
  userId?: string;

  @ApiPropertyOptional({ example: 'jo***@ex***.com' })
  userEmailMasked?: string;

  @ApiPropertyOptional({ example: 500 })
  statusCode?: number;
}
