import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsOptional,
  IsString,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class UpdateMeDto {
  @ApiPropertyOptional({ example: 'Novo Nome' })
  @IsOptional()
  @IsString()
  nome?: string;

  @ApiPropertyOptional({ example: 'user@example.com' })
  @IsOptional()
  @IsEmail()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email?: string;

  @ApiPropertyOptional({
    description: 'Obrigatória quando novaSenha for enviada.',
  })
  @ValidateIf((o: UpdateMeDto) => o.novaSenha != null && o.novaSenha.length > 0)
  @IsString()
  senhaAtual?: string;

  @ApiPropertyOptional({ example: 'novaSenhaSegura1', minLength: 6 })
  @IsOptional()
  @IsString()
  @MinLength(6)
  novaSenha?: string;
}
