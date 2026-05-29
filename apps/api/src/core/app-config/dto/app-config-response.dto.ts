import { ApiProperty } from '@nestjs/swagger';

export class AppConfigResponseDto {
  @ApiProperty({
    description: 'Link de suporte (WhatsApp) configurado via ambiente.',
    example: 'https://wa.me/5511999999999',
    nullable: true,
  })
  supportUrl: string | null;

  @ApiProperty({
    description:
      'Mensagem informativa exibida quando o link de suporte nao estiver disponivel (ex.: usuario nao autenticado).',
    example: 'Faça login para acessar o link de suporte.',
    nullable: true,
  })
  supportMessage: string | null;

  @ApiProperty({
    description: 'Pacotes de cobranca expostos para o frontend.',
    example: {
      pack_trial: { title: 'Aplicacao Unica', credits: 1, price: 9.9 },
      pack_popular: { title: 'Mais Escolhido (3 Curriculos Adaptados)', credits: 3, price: 19.9 },
      pack_elite: { title: 'Melhor para Candidaturas (5 Curriculos Adaptados)', credits: 5, price: 29.9 },
    },
  })
  billingPackages: Record<string, unknown>;

  @ApiProperty({
    description: 'Preço da geração avulsa do currículo Micro-SaaS.',
    example: 9.90,
  })
  microSaasPrice: number;
}
