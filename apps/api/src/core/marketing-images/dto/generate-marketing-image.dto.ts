import { IsOptional, IsString, IsNotEmpty, IsNumber, Max, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GenerateMarketingImageDto {
  @ApiProperty({ example: 'Sincronize contatos em tempo real com n8n', description: 'Título principal da imagem' })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ example: 'Automação de Leads', required: false, description: 'Subtítulo posicionado acima do título' })
  @IsOptional()
  @IsString()
  subtitle?: string;

  @ApiProperty({ example: 'NOVIDADE NO SAAS', required: false, description: 'Texto da tag de destaque superior' })
  @IsOptional()
  @IsString()
  badge?: string;

  @ApiProperty({ example: 'Conecte seus formulários web diretamente ao CRM em menos de <span class="highlight">2 minutos</span>.', description: 'Descrição textual do card (suporta HTML/CSS básico)' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ example: 'SaaSFlow', required: false, description: 'Nome da marca no rodapé' })
  @IsOptional()
  @IsString()
  brandName?: string;

  @ApiProperty({ example: '@saasflow_app', required: false, description: 'Rede social/Handle no rodapé' })
  @IsOptional()
  @IsString()
  handle?: string;

  @ApiProperty({ example: '#38BDF8', required: false, description: 'Cor primária em formato hexadecimal' })
  @IsOptional()
  @IsString()
  primaryColor?: string;

  @ApiProperty({ example: '#818CF8', required: false, description: 'Cor secundária em formato hexadecimal' })
  @IsOptional()
  @IsString()
  secondaryColor?: string;

  @ApiProperty({ example: 1080, required: false, description: 'Largura em pixels da imagem final' })
  @IsOptional()
  @IsNumber()
  @Min(200)
  @Max(2000)
  width?: number;

  @ApiProperty({ example: 1080, required: false, description: 'Altura em pixels da imagem final' })
  @IsOptional()
  @IsNumber()
  @Min(200)
  @Max(2000)
  height?: number;
}
