import { ApiProperty } from '@nestjs/swagger';

export class GetCreditsResponseDto {
  @ApiProperty({
    description: 'Quantidade de créditos disponíveis do usuário',
    example: 5,
  })
  credits: number;
}
