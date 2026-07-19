import { IsBoolean, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateFollowUpDto {
  @ApiProperty({ example: true, description: 'Se o acompanhamento via WhatsApp foi realizado' })
  @IsBoolean()
  @IsNotEmpty()
  whatsappFollowUp: boolean;
}
