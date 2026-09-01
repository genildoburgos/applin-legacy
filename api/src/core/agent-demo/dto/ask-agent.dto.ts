import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class AskAgentDto {
  @ApiProperty({
    description: 'Mensagem/pergunta do usuário para o agente.',
    example: 'Como faço para exportar meu currículo em PDF?',
    minLength: 1,
    maxLength: 2000,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  question: string;

  @ApiProperty({
    description: 'Identificador opcional da conversa, para futura persistência de contexto.',
    required: false,
    example: 'demo-123',
    maxLength: 100,
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  conversationId?: string;
}
