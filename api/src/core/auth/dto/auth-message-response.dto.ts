import { ApiProperty } from '@nestjs/swagger';

export class AuthMessageResponseDto {
  @ApiProperty({
    example: 'Se o e-mail existir, enviaremos instruções de recuperação.',
  })
  message: string;
}
