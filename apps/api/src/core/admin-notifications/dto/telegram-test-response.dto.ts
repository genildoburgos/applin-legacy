import { ApiProperty } from '@nestjs/swagger';

export class TelegramTestResponseDto {
  @ApiProperty({ example: true })
  sent: boolean;

  @ApiProperty({ example: 12345, nullable: true })
  messageId: number | null;
}

