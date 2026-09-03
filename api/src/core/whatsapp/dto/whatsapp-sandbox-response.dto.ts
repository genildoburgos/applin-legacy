import { ApiProperty } from '@nestjs/swagger';

export class WhatsappSandboxMessageResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;

  @ApiProperty({ enum: ['inbound', 'outbound'], example: 'outbound' })
  direction: 'inbound' | 'outbound';

  @ApiProperty({ example: 'applin-homolog' })
  instance: string;

  @ApiProperty({ example: '5587999999999' })
  number: string;

  @ApiProperty({ example: 'Olá! Como posso ajudar?' })
  text: string;

  @ApiProperty({ example: '2026-09-02T13:00:00.000Z', format: 'date-time' })
  createdAt: string;
}

export class WhatsappSandboxSessionResponseDto {
  @ApiProperty({ format: 'uuid' })
  sessionId: string;

  @ApiProperty({ example: 'applin-homolog' })
  instance: string;

  @ApiProperty({ example: '5587999999999' })
  number: string;

  @ApiProperty({ example: '2026-09-02T13:00:00.000Z', format: 'date-time' })
  createdAt: string;

  @ApiProperty({ example: '2026-09-02T13:01:00.000Z', format: 'date-time' })
  updatedAt: string;

  @ApiProperty({ type: [WhatsappSandboxMessageResponseDto] })
  messages: WhatsappSandboxMessageResponseDto[];

  @ApiProperty({ enum: ['presentation', 'agent-demo'], example: 'agent-demo' })
  mode: string;
}

export class WhatsappSandboxSendResponseDto extends WhatsappSandboxSessionResponseDto {
  @ApiProperty({ example: true })
  accepted: boolean;

  @ApiProperty({ example: false })
  duplicate: boolean;

  @ApiProperty({ example: 'applin-homolog:MESSAGES_UPSERT:3EB0A438C129EFFE67A62B' })
  eventId: string;
}
