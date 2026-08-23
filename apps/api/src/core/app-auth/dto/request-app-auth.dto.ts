import { ApiProperty } from '@nestjs/swagger';
import { IsEmail } from 'class-validator';

export class RequestAppAuthDto {
  @ApiProperty({
    example: 'usuario@exemplo.com',
    format: 'email',
    description: 'E-mail que receberá o código de acesso de uso único.',
  })
  @IsEmail()
  email: string;
}
