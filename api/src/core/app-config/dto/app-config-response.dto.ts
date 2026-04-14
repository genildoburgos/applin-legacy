import { ApiProperty } from '@nestjs/swagger';

export class AppConfigResponseDto {
  @ApiProperty({
    description: 'Link de suporte (WhatsApp) configurado via ambiente.',
    example: 'https://wa.me/5511999999999',
    nullable: true,
  })
  supportUrl: string | null;

  @ApiProperty({
    description: 'Pacotes de cobranca expostos para o frontend.',
    example: {
      pack_10: { credits: 10, priceCents: 1990, label: '10 Creditos' },
    },
  })
  billingPackages: Record<string, unknown>;
}
