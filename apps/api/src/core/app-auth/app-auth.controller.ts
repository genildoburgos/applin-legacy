import { Body, Controller, Get, Post, Req, UseGuards, ValidationPipe } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { AppAuthService } from './app-auth.service';
import { AppAuthGuard } from './app-auth.guard';
import { RequestAppLoginDto } from './dto/request-app-login.dto';
import { VerifyAppLoginDto } from './dto/verify-app-login.dto';

@Controller('app/auth')
export class AppAuthController {
  constructor(private readonly auth: AppAuthService) {}

  @Post('request')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  request(@Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })) dto: RequestAppLoginDto) {
    return this.auth.requestLogin(dto.email);
  }

  @Post('verify')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  verify(@Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })) dto: VerifyAppLoginDto) {
    return this.auth.verifyLogin(dto.email, dto.code);
  }

  @Get('me')
  @UseGuards(AppAuthGuard)
  me(@Req() request: Request) {
    return { accountId: request['appUser'].accountId };
  }
}
