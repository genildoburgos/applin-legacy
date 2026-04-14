import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateCheckoutDto {
  @ApiProperty({
    example: 'pack_essential',
    description: 'Identificador do pacote de créditos',
  })
  @IsString()
  @MinLength(1)
  packageId: string;
}
