import { Body, Controller, Delete, Get, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { AppAuthService } from './app-auth.service';
import { RequestAppAuthDto } from './dto/request-app-auth.dto';
import { VerifyAppAuthDto } from './dto/verify-app-auth.dto';
import { AppAuthGuard, type AppAuthenticatedRequest } from './guard/app-auth.guard';
import { AccountLinkingService, getShadowProfileId } from './account-linking.service';
import { AccountDeletionService } from './account-deletion.service';
import { KitRepository } from '../kits/kit.repository';

@ApiTags('app-auth')
@Controller('app/auth')
export class AppAuthController {
  constructor(
    private readonly appAuthService: AppAuthService,
    private readonly linking: AccountLinkingService,
    private readonly deletion: AccountDeletionService,
    private readonly kits: KitRepository,
  ) {}

  @Post('request')
  @ApiOperation({ summary: 'Solicitar código OTP de acesso ao app' })
  @ApiResponse({ status: 201, description: 'Challenge criado e código enviado por e-mail' })
  @Throttle({ default: { limit: 5, ttl: 3600000 } })
  request(@Body() dto: RequestAppAuthDto) {
    return this.appAuthService.requestChallenge(dto.email);
  }

  @Post('verify')
  @ApiOperation({ summary: 'Validar OTP e abrir sessão segura' })
  @ApiResponse({ status: 201, description: 'Sessão criada em cookie httpOnly' })
  @Throttle({ default: { limit: 10, ttl: 3600000 } })
  async verify(@Body() dto: VerifyAppAuthDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.appAuthService.verifyChallenge(dto.challengeId, dto.code);
    response.cookie('applin_session', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60 * 1000,
      path: '/',
    });
    try {
      await this.linking.linkShadowProfile(result.account);
    } catch (error) {
      console.warn(JSON.stringify({ event: 'SHADOW_PROFILE_LINKING_DEFERRED', accountId: result.account.id, reason: error instanceof Error ? error.message : String(error) }));
    }
    return { account: result.account, expiresInSeconds: result.expiresInSeconds };
  }

  @Get('me')
  @ApiOperation({ summary: 'Obter conta autenticada' })
  @UseGuards(AppAuthGuard)
  me(@Req() request: AppAuthenticatedRequest) {
    return { account: request.appAccount };
  }

  @Post('logout')
  @ApiOperation({ summary: 'Revogar sessão atual' })
  @UseGuards(AppAuthGuard)
  async logout(@Req() request: AppAuthenticatedRequest, @Res({ passthrough: true }) response: Response): Promise<{ revoked: true }> {
    await this.appAuthService.revoke(request.appAccessToken as string);
    response.cookie('applin_session', '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', maxAge: 0, path: '/' });
    return { revoked: true };
  }

  @Delete('account')
  @ApiOperation({ summary: 'Excluir conta e anonimizar dados pessoais' })
  @ApiResponse({ status: 200, description: 'Conta excluída' })
  @UseGuards(AppAuthGuard)
  async deleteAccount(@Req() request: AppAuthenticatedRequest): Promise<{ scheduled: true; deadline: string }> {
    await this.deletion.deleteAccount(request.appAccount as NonNullable<AppAuthenticatedRequest['appAccount']>);
    return { scheduled: true, deadline: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString() };
  }

  @Get('guest/recover')
  @ApiOperation({ summary: 'Recuperar kits de um guest pelo e-mail' })
  @ApiResponse({ status: 200, description: 'Kits associados ao shadow profile' })
  @Throttle({ default: { limit: 10, ttl: 3600000 } })
  async recoverGuest(@Query('email') email: string) {
    const normalized = email?.trim().toLowerCase();
    if (!normalized) return { userId: null, kits: [] };
    const userId = getShadowProfileId(normalized);
    const legacyUserId = `anon_${normalized}`;
    const kits = (await Promise.all([this.kits.findByUserId(userId), this.kits.findByUserId(legacyUserId)])).flat().filter((kit, index, all) => all.findIndex((candidate) => candidate.kitId === kit.kitId) === index);
    return { userId, kits };
  }
}
