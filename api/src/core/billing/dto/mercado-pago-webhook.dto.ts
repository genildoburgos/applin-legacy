import { ApiProperty } from '@nestjs/swagger';
import { IsObject, IsOptional, IsString } from 'class-validator';

class MercadoPagoWebhookDataDto {
  @ApiProperty({ example: '123456789' })
  @IsString()
  id: string;
}

export class MercadoPagoWebhookDto {
  @ApiProperty({ example: 'payment' })
  @IsString()
  type: string;

  @ApiProperty({ type: MercadoPagoWebhookDataDto })
  @IsObject()
  data: MercadoPagoWebhookDataDto;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  action?: string;
}
