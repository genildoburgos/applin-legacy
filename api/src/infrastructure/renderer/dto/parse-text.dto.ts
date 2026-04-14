import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ParseTextDto {
    @ApiProperty({
        description: 'Texto puro do currículo (copiado e colado)',
        example: 'João da Silva\nEngenheiro de Software\nExperiência em NestJS...',
    })
    @IsNotEmpty({ message: 'O texto não pode ser vazio' })
    @IsString({ message: 'O texto deve ser uma string' })
    rawText: string;
}
