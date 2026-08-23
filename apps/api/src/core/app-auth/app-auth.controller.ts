import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { ErrorResponseDto } from '../../common/dto/error-response.dto';
import { AccountDeletionService } from './account-deletion.service';
import { AccountLinkingService, getShadowProfileId } from './account-linking.service';
import { AppAuthService } from './app-auth.service';
import {
  AppAuthChallengeResponseDto,
  AppAuthLogoutResponseDto,
  AppAuthMeResponseDto,
  AppAuthSessionResponseDto,
} from './dto/app-auth-response.dto';
import { RequestAppAuthDto } from './dto/request-app-auth.dto';
import { VerifyAppAuthDto } from './dto/verify-app-auth.dto';
import { AppAuthGuard, type AppAuthenticatedRequest } from './guard/app-auth.guard';
import { KitRepository } from '../kits/kit.repository';

@ApiTags('AppAuth')
@Controller('app/auth')
export class AppAuthController {
  constructor(
    private readonly appAuthService: AppAuthService,
    private readonly linking: AccountLinkingService,
    private readonly deletion: AccountDeletionService,
    private readonly kits: KitRepository,
  ) {}

  @Post('request')
  @Throttle({ default: { limit: 5, ttl: 3600000 } })
  @ApiOperation({
    operationId: 'appAuthRequestChallenge',
    summary: '1. Solicitar código OTP de acesso',
    description:
      'Envia um código de 6 dígitos para o e-mail informado. O código expira em 10 minutos e o challengeId deve ser usado na etapa seguinte.',
  })
  @ApiBody({ type: RequestAppAuthDto })
  @ApiResponse({ status: 201, type: AppAuthChallengeResponseDto, description: 'Challenge criado e código enviado por e-mail.' })
  @ApiResponse({ status: 400, type: ErrorResponseDto, description: 'E-mail inválido ou body desconhecido.' })
  @ApiResponse({ status: 429, type: ErrorResponseDto, description: 'Limite de solicitações excedido.' })
  request(@Body() dto: RequestAppAuthDto) {
    return this.appAuthService.requestChallenge(dto.email);
  }

  @Post('verify')
  @Throttle({ default: { limit: 10, ttl: 3600000 } })
  @ApiOperation({
    operationId: 'appAuthVerifyChallenge',
    summary: '2. Validar OTP e abrir sessão segura',
    description:
      'Valida o código recebido, grava a sessão no cookie httpOnly applin_session e vincula kits/pedidos antigos do mesmo e-mail à conta autenticada. O challenge só pode ser usado uma vez.',
  })
  @ApiBody({ type: VerifyAppAuthDto })
  @ApiResponse({ status: 201, type: AppAuthSessionResponseDto, description: 'Sessão criada em cookie httpOnly.' })
  @ApiResponse({ status: 400, type: ErrorResponseDto, description: 'challengeId, code ou body inválido.' })
  @ApiResponse({ status: 401, type: ErrorResponseDto, description: 'Código inválido, expirado ou já utilizado.' })
  @ApiResponse({ status: 403, type: ErrorResponseDto, description: 'Challenge bloqueado após tentativas excedidas.' })
  @ApiResponse({ status: 429, type: ErrorResponseDto, description: 'Limite de tentativas excedido.' })
  async verify(
    @Body() dto: VerifyAppAuthDto,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AppAuthSessionResponseDto> {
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
      console.warn(JSON.stringify({
        event: 'SHADOW_PROFILE_LINKING_DEFERRED',
        accountId: result.account.id,
        reason: error instanceof Error ? error.message : String(error),
      }));
    }

    return {
      account: result.account,
      expiresInSeconds: result.expiresInSeconds,
    };
  }

  @Get('me')
  @UseGuards(AppAuthGuard)
  @ApiBearerAuth('app-session')
  @ApiCookieAuth('app-session-cookie')
  @ApiOperation({
    operationId: 'appAuthMe',
    summary: '3. Consultar conta autenticada',
    description: 'Usa preferencialmente o cookie httpOnly criado por /verify; também aceita Authorization: Bearer para clientes não browser.',
  })
  @ApiResponse({ status: 200, type: AppAuthMeResponseDto, description: 'Conta autenticada.' })
  @ApiResponse({ status: 401, type: ErrorResponseDto, description: 'Sessão ausente, inválida, expirada ou revogada.' })
  me(@Req() request: AppAuthenticatedRequest) {
    return { account: request.appAccount };
  }

  @Post('logout')
  @UseGuards(AppAuthGuard)
  @ApiBearerAuth('app-session')
  @ApiCookieAuth('app-session-cookie')
  @ApiOperation({
    operationId: 'appAuthLogout',
    summary: '4. Revogar sessão atual',
    description: 'Revoga a sessão autenticada e remove o cookie applin_session.',
  })
  @ApiResponse({ status: 201, type: AppAuthLogoutResponseDto, description: 'Sessão revogada.' })
  @ApiResponse({ status: 401, type: ErrorResponseDto, description: 'Sessão ausente, inválida, expirada ou revogada.' })
  async logout(
    @Req() request: AppAuthenticatedRequest,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AppAuthLogoutResponseDto> {
    await this.appAuthService.revoke(request.appAccessToken as string);
    response.cookie('applin_session', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0,
      path: '/',
    });
    return { revoked: true };
  }

  @Delete('account')
  @UseGuards(AppAuthGuard)
  @ApiBearerAuth('app-session')
  @ApiCookieAuth('app-session-cookie')
  @ApiOperation({
    operationId: 'appAuthDeleteAccount',
    summary: 'Excluir conta e anonimizar dados',
    description: 'Revoga as sessões, remove materiais do S3 e anonimiza os dados associados à conta.',
  })
  @ApiResponse({ status: 200, description: 'Conta excluída e dados anonimizados.' })
  @ApiResponse({ status: 401, type: ErrorResponseDto, description: 'Sessão ausente, inválida, expirada ou revogada.' })
  async deleteAccount(
    @Req() request: AppAuthenticatedRequest,
  ): Promise<{ scheduled: true; deadline: string }> {
    await this.deletion.deleteAccount(
      request.appAccount as NonNullable<AppAuthenticatedRequest['appAccount']>,
    );
    return {
      scheduled: true,
      deadline: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
    };
  }

  @Get('guest/recover')
  @Throttle({ default: { limit: 10, ttl: 3600000 } })
  @ApiOperation({
    operationId: 'appAuthRecoverGuest',
    summary: 'Recuperar kits anteriores pelo e-mail',
    description: 'Localiza kits ainda associados ao shadow profile antes da autenticação.',
  })
  @ApiResponse({ status: 200, description: 'Kits associados ao shadow profile.' })
  @ApiResponse({ status: 429, type: ErrorResponseDto, description: 'Limite de consultas excedido.' })
  async recoverGuest(@Query('email') email: string) {
    const normalized = email?.trim().toLowerCase();
    if (!normalized) return { userId: null, kits: [] };

    const userId = getShadowProfileId(normalized);
    const legacyUserId = `anon_${normalized}`;
    const kits = (await Promise.all([
      this.kits.findByUserId(userId),
      this.kits.findByUserId(legacyUserId),
    ])).flat().filter((kit, index, all) =>
      all.findIndex((candidate) => candidate.kitId === kit.kitId) === index,
    );

    return { userId, kits };
  }
}
