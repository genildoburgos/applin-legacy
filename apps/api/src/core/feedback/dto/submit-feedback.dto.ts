import { IsString, IsNotEmpty, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SubmitFeedbackDto {
  @ApiProperty({ example: 'Sugestão' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ example: 'Gostaria de um botão azul.' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  message: string;
}
