import { ApiProperty } from '@nestjs/swagger';

export class RenderResumePdfResponseDto {
  @ApiProperty({ example: 'resume-123' })
  resumeId!: string;

  @ApiProperty({
    example: 'ready',
    description: 'Estado atual do artefato PDF após a requisição de geração.',
  })
  status!: 'ready';

  @ApiProperty({
    example: false,
    description:
      'Indica se o PDF existente foi reaproveitado (true) ou se uma nova renderização foi executada (false).',
  })
  wasReused!: boolean;

  @ApiProperty({
    example: 'harvard',
    description: 'Template efetivamente usado na geração.',
  })
  templateId!: string;

  @ApiProperty({
    example: '3',
    description:
      'Versão do conteúdo do currículo utilizada para gerar/reaproveitar o PDF.',
  })
  version!: string;
}
