import { ApiProperty } from '@nestjs/swagger';

export class PublicPlanConfigDto {
  @ApiProperty({ enum: ['CURRICULUM_PRO', 'APPLICATION_KIT', 'INTERVIEW_KIT'] })
  id!: string;

  @ApiProperty()
  name!: string;

  @ApiProperty({ description: 'Preço em centavos de BRL.' })
  priceInCents!: number;
}

export class ConfigResponseDto {
  @ApiProperty({ nullable: true })
  supportUrl!: string | null;

  @ApiProperty({ nullable: true })
  supportMessage!: string | null;

  @ApiProperty({ description: 'Preço legado em BRL.' })
  microSaasPrice!: number;

  @ApiProperty({ type: [PublicPlanConfigDto] })
  plans!: PublicPlanConfigDto[];
}
