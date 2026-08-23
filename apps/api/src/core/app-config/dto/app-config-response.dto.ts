import { ApiProperty } from '@nestjs/swagger';

export class PublicPlanConfigDto {
  @ApiProperty({ enum: ['CURRICULUM_PRO', 'APPLICATION_KIT', 'INTERVIEW_KIT'] })
  id: 'CURRICULUM_PRO' | 'APPLICATION_KIT' | 'INTERVIEW_KIT';

  @ApiProperty()
  name: string;

  @ApiProperty({ description: 'Preço em centavos de BRL.' })
  priceInCents: number;
}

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
    description: 'Preço da geração avulsa do currículo Micro-SaaS.',
    example: 19.00,
  })
  microSaasPrice: number;

  @ApiProperty({ type: [PublicPlanConfigDto] })
  plans: PublicPlanConfigDto[];
}
