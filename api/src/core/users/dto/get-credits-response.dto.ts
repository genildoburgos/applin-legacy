import { ApiProperty } from '@nestjs/swagger';

export class GetCreditsResponseDto {
  @ApiProperty({
    description: 'Quantidade de créditos (Applin Coins) disponíveis do usuário',
    example: 5,
  })
  credits: number;

  @ApiProperty({
    description: 'Plano de conta do usuário (FREE, CLASSIC, ELITE)',
    example: 'FREE',
    enum: ['FREE', 'CLASSIC', 'ELITE'],
  })
  accountPlan: 'FREE' | 'CLASSIC' | 'ELITE';
}
