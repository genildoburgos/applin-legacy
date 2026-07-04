import { Controller, Post, Body, HttpCode, HttpStatus, BadRequestException } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';
import { LeadsService } from './leads.service';

class CaptureLeadDto {
  @ApiProperty({
    description: 'E-mail address of the lead',
    example: 'lead@example.com',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;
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
    
    await this.leadsService.captureLead(body.email);
    return { success: true };
  }
}
