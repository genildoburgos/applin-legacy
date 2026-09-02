import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class WhatsappSandboxIdentityDto {
  @ApiProperty({ example: 'applin-homolog', description: 'Nome da instância simulada da Evolution API.' })
  @IsString()
  @MinLength(1)
  @MaxLength(100)
  instance: string;

  @ApiProperty({ example: '5587999999999', description: 'Número do contato de teste, com DDI e DDD.' })
  @IsString()
  @MinLength(8)
  @MaxLength(30)
  number: string;
}

export class WhatsappSandboxMessageDto extends WhatsappSandboxIdentityDto {

  @ApiProperty({ example: 'Como faço para baixar meu currículo?', maxLength: 2000 })
  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  text: string;

  @ApiPropertyOptional({ example: 'Contato de teste', maxLength: 120 })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  pushName?: string;
}
