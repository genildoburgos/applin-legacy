import { ApiProperty } from '@nestjs/swagger';

export class EmailTestResponseDto {
  @ApiProperty({
    description: 'Whether the email was sent successfully',
    example: true,
  })
  success: boolean;

  @ApiProperty({
    description: 'A message detailing the result',
    example: 'E-mail de teste enviado com sucesso para test@example.com',
  })
  message: string;
}
