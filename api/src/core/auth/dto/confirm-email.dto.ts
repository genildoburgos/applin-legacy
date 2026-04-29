import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsEmail, Matches } from 'class-validator';

export class ConfirmEmailDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  email: string;

  @ApiProperty({ example: '123456' })
  @Matches(/^\d{6}$/, {
    message: 'O código deve conter exatamente 6 dígitos numéricos.',
  })
  code: string;
}
