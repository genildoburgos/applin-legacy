import { ApiProperty } from '@nestjs/swagger';

export class AgentResponseDto {
  @ApiProperty({
    description: 'Resposta final do agente em linguagem natural.',
    example: 'Para exportar em PDF, abra o currículo e clique em Baixar > PDF.',
  })
  answer: string;

  @ApiProperty({
    description: 'Intenção detectada pelo classificador.',
    enum: ['faq', 'smalltalk', 'unknown'],
    example: 'faq',
  })
  intent: 'faq' | 'smalltalk' | 'unknown';

  @ApiProperty({ description: 'Confiança da classificação [0..1].', example: 0.92 })
  confidence: number;

  @ApiProperty({
    description: 'Indica se o fluxo sugere encaminhamento para atendimento humano.',
    example: false,
  })
  shouldHandoff: boolean;

  @ApiProperty({
    description: 'Modelo de IA usado, quando houver chamada ao provedor.',
    required: false,
    example: 'gemini-2.5-flash-lite',
  })
  modelUsed?: string;
}
