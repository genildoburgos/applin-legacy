import { ApiProperty } from '@nestjs/swagger';

export class TelegramStatusResponseDto {
  @ApiProperty({ example: true })
  enabled: boolean;

  @ApiProperty({ example: true })
  tokenConfigured: boolean;

  @ApiProperty({ example: true })
  chatIdConfigured: boolean;
}

