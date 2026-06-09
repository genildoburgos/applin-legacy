import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CampaignInteractionDto {
  @ApiProperty({ description: 'ID da campanha' })
  @IsString()
  @IsNotEmpty()
  campaignId: string;

  @ApiProperty({ description: 'Resposta curta selecionada' })
  @IsString()
  @IsNotEmpty()
  answer: string;

  @ApiPropertyOptional({ description: 'Opção extra / motivo do feedback' })
  @IsString()
  @IsOptional()
  reason?: string;
}
