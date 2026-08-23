import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, MaxLength, MinLength } from 'class-validator';

export class VerifyAppAuthDto {
  @ApiProperty({
    example: '00000000-0000-0000-0000-000000000000',
    minLength: 16,
    maxLength: 128,
    description: 'ID retornado por POST /app/auth/request.',
  })
  @IsString()
  @MinLength(16)
  @MaxLength(128)
  challengeId: string;

  @ApiProperty({
    example: '123456',
    minLength: 6,
    maxLength: 6,
    pattern: '^\\d{6}$',
    description: 'Código de 6 dígitos recebido por e-mail.',
  })
  @IsString()
  @Length(6, 6)
  code: string;
}
