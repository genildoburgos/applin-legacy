import { ApiProperty } from '@nestjs/swagger';

export class GetCreditsResponseDto {
  @ApiProperty({
    description: 'Quantidade de créditos (Applin Coins) disponíveis do usuário',
    example: 5,
  })
  credits: number;
}
