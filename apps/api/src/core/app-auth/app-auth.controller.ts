import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AppAuthService } from './app-auth.service';
import { RequestAppAuthDto } from './dto/request-app-auth.dto';
import { VerifyAppAuthDto } from './dto/verify-app-auth.dto';
import { AppAuthGuard, type AppAuthenticatedRequest } from './guard/app-auth.guard';

@Controller('app/auth')
export class AppAuthController {
  constructor(private readonly appAuthService: AppAuthService) {}

  @Post('request')
  @Throttle({ default: { limit: 5, ttl: 3600000 } })
  request(@Body() dto: RequestAppAuthDto) {
    return this.appAuthService.requestChallenge(dto.email);
  }

  @Post('verify')
  @Throttle({ default: { limit: 10, ttl: 3600000 } })
  verify(@Body() dto: VerifyAppAuthDto) {
    return this.appAuthService.verifyChallenge(dto.challengeId, dto.code);
  }

  @Get('me')
  @UseGuards(AppAuthGuard)
  me(@Req() request: AppAuthenticatedRequest) {
    return { account: request.appAccount };
  }

  @Post('logout')
  @UseGuards(AppAuthGuard)
  async logout(@Req() request: AppAuthenticatedRequest): Promise<{ revoked: true }> {
    await this.appAuthService.revoke(request.appAccessToken as string);
    return { revoked: true };
  }
}
