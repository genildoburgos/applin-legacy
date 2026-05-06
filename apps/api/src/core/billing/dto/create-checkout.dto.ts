import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreateCheckoutDto {
  @ApiProperty({
    example: 'pack_popular',
    description: 'Identificador do pacote de créditos',
  })
  @IsString()
  @MinLength(1)
  packageId: string;

  @ApiProperty({
    example: '/app?state=PAYWALL',
    description: 'Caminho interno opcional para retorno após pagamento aprovado',
    required: false,
  })
  @IsOptional()
  @IsString()
  @MinLength(1)
  returnUrl?: string;
}
