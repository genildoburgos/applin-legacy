import { ApiProperty } from '@nestjs/swagger';

export class TelegramStatusResponseDto {
  @ApiProperty({ example: true })
  enabled: boolean;

  @ApiProperty({ example: true })
  tokenConfigured: boolean;

  @ApiProperty({ example: true })
  chatIdConfigured: boolean;

  @ApiProperty({ example: true })
  alertBotEnabled: boolean;

  @ApiProperty({ example: true })
  alertBotTokenConfigured: boolean;

  @ApiProperty({ example: true })
  alertBotChatIdConfigured: boolean;
}

