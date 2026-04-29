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
      pack_trial: { title: 'Aplicacao Unica', credits: 1, price: 9 },
      pack_popular: { title: '3 Curriculos Otimizados', credits: 3, price: 19 },
      pack_elite: { title: '10 Curriculos Otimizados Premium', credits: 10, price: 49 },
    },
  })
  billingPackages: Record<string, unknown>;
}
