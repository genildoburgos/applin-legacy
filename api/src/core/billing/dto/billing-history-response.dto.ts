import { ApiProperty } from '@nestjs/swagger';

export class BillingHistoryItemDto {
  @ApiProperty({ example: 'pay_123456789' })
  paymentId: string;

  @ApiProperty({ example: 'mercado_pago' })
  provider: string;

  @ApiProperty({ example: 'APPROVED_CREDITED' })
  status: string;

  @ApiProperty({ example: 3 })
  credits: number;

  @ApiProperty({ example: 'pack_popular', nullable: true })
  packageId: string | null;

  @ApiProperty({ example: '3 Currículos Otimizados', nullable: true })
  packageTitle: string | null;

  @ApiProperty({ example: 1713312000000 })
  createdAt: number;

  @ApiProperty({ example: 1713312065000 })
  updatedAt: number;
}

export class BillingHistoryResponseDto {
  @ApiProperty({ type: [BillingHistoryItemDto] })
  items: BillingHistoryItemDto[];

  @ApiProperty({
    description: 'Cursor para próxima página; null quando não houver mais itens.',
    nullable: true,
    example: 'pay_987654321',
  })
  nextCursor: string | null;
}
