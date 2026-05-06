import { ApiProperty } from '@nestjs/swagger';

export class GetCreditsResponseDto {
  @ApiProperty({
    description: 'Quantidade de créditos (Applin Coins) disponíveis do usuário',
    example: 5,
  })
  credits: number;

  @ApiProperty({
    description: 'Data de expiração dos créditos no formato ISO 8601',
    example: '2024-05-30T12:00:00Z',
    required: false,
  })
  creditsExpiry?: string;

  @ApiProperty({
    description: 'Indica se o usuário já realizou compras (isento de expiração)',
    example: true,
    required: false,
  })
  isPaidUser?: boolean;
}
