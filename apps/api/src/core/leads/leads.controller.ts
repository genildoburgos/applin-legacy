import { Controller, Post, Body, HttpCode, HttpStatus, BadRequestException } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, Length, Matches } from 'class-validator';
import { LeadsService } from './leads.service';

class CaptureLeadDto {
  @ApiProperty({
    description: 'E-mail address of the lead',
    example: 'lead@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  @Length(5, 100, { message: 'O e-mail deve ter entre 5 e 100 caracteres.' })
  email: string;

  @ApiProperty({
    description: 'WhatsApp/Phone number of the lead',
    example: '+5511999999999',
    required: true,
  })
  @IsNotEmpty()
  @Length(10, 25, { message: 'O telefone deve ter entre 10 e 25 caracteres.' })
  @Matches(/^[+]{0,1}[0-9\s()+-]+$/, {
    message: 'Telefone inválido. Utilize apenas números, espaços, parênteses, hífen e sinal de mais (+).',
  })
  phone: string;
}

@Controller('leads')
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @Post('capture')
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 3, ttl: 3600000 } }) // 3 requests per hour max
  async captureLead(@Body() body: CaptureLeadDto) {
    if (!body.email || !body.email.includes('@')) {
      throw new BadRequestException('Invalid email');
    }
    if (!body.phone || body.phone.trim().length === 0) {
      throw new BadRequestException('Invalid phone number');
    }
    
    await this.leadsService.captureLead(body.email, body.phone);
    return { success: true };
  }
}
