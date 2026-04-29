import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthMessageResponseDto } from './dto/auth-message-response.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ConfirmEmailDto } from './dto/confirm-email.dto';
import { ResendConfirmationDto } from './dto/resend-confirmation.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { AuthGuard } from './guard/auth.guard';
import type { Request, Response } from 'express';
import { Throttle } from '@nestjs/throttler';
import { GoogleAuthGuard } from './guard/google-auth.guard';
import { GoogleAuthProfile } from './google.strategy';
import { JwtAuthGuard } from './guard/jwt-auth.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) { }

  @Post('login')
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  @ApiOperation({ summary: 'Login and receive a JWT access token' })
  @ApiBody({ type: LoginDto })
  @ApiResponse({
    status: 201,
    description: 'Successful login, returns access token',
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('forgot-password')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({
    summary: 'Solicita recuperação de senha e envia e-mail transacional quando elegível',
  })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiResponse({
    status: 201,
    description: 'Resposta genérica para evitar enumeração de usuários',
    type: AuthMessageResponseDto,
  })
  async forgotPassword(
    @Body() dto: ForgotPasswordDto,
  ): Promise<AuthMessageResponseDto> {
    return this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  @ApiOperation({
    summary: 'Valida token de recuperação e redefine a senha local do usuário',
  })
  @ApiBody({ type: ResetPasswordDto })
  @ApiResponse({
    status: 201,
    description: 'Senha redefinida com sucesso',
    type: AuthMessageResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Payload inválido' })
  @ApiResponse({ status: 401, description: 'Token inválido ou expirado' })
  async resetPassword(
    @Body() dto: ResetPasswordDto,
  ): Promise<AuthMessageResponseDto> {
    return this.authService.resetPassword(dto);
  }

  @Post('confirm-email')
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  @ApiOperation({
    summary: 'Valida o código de 6 dígitos enviado para o e-mail do usuário',
  })
  @ApiBody({ type: ConfirmEmailDto })
  @ApiResponse({
    status: 201,
    description: 'E-mail confirmado com sucesso',
    type: AuthMessageResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Código inválido ou expirado' })
  async confirmEmail(
    @Body() dto: ConfirmEmailDto,
  ): Promise<AuthMessageResponseDto> {
    return this.authService.confirmEmail(dto.email, dto.code);
  }

  @Post('resend-confirmation')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({
    summary: 'Reenvia código de confirmação para contas ainda não confirmadas',
  })
  @ApiBody({ type: ResendConfirmationDto })
  @ApiResponse({
    status: 201,
    description: 'Resposta genérica para evitar enumeração de usuários',
    type: AuthMessageResponseDto,
  })
  async resendConfirmation(
    @Body() dto: ResendConfirmationDto,
  ): Promise<AuthMessageResponseDto> {
    return this.authService.resendEmailConfirmation(dto.email);
  }

  @Get('google')
  @UseGuards(GoogleAuthGuard)
  @ApiOperation({ summary: 'Start Google OAuth login flow' })
  async googleLogin(): Promise<void> {
    return;
  }

  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  @ApiOperation({ summary: 'Google OAuth callback and JWT redirect' })
  async googleCallback(
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const profile = req.user as GoogleAuthProfile;
    const result = await this.authService.loginWithGoogle(profile);
    const cookieName = process.env.AUTH_COOKIE_NAME ?? 'access_token';
    let redirectTarget = result.redirectUrl;

    res.cookie(cookieName, result.access_token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
    });

    try {
      const redirectUrl = new URL(result.redirectUrl);
      const hasToken =
        redirectUrl.searchParams.has('token') ||
        redirectUrl.searchParams.has('access_token');

      if (!hasToken) {
        redirectUrl.searchParams.set('token', result.access_token);
      }

      redirectTarget = redirectUrl.toString();
    } catch {
      const separator = result.redirectUrl.includes('?') ? '&' : '?';
      redirectTarget = `${result.redirectUrl}${separator}token=${encodeURIComponent(result.access_token)}`;
    }

    res.redirect(redirectTarget);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  @ApiBearerAuth('JWT')
  @ApiOperation({ summary: 'Return authenticated user profile' })
  @ApiResponse({ status: 200, description: 'Authenticated user data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async me(@Req() req: Request) {
    const authUser = req.user as { id: string };
    return this.authService.me(authUser.id);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(204)
  @ApiBearerAuth('JWT')
  @ApiOperation({
    summary:
      'Logout da sessão atual; limpa cookie JWT quando aplicável ou retorna 204 para fluxo Bearer',
  })
  @ApiResponse({ status: 204, description: 'Logout processed successfully' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    const hasCookiesHeader = typeof req.headers.cookie === 'string';
    const cookieName = process.env.AUTH_COOKIE_NAME ?? 'access_token';
    const shouldClearCookie =
      hasCookiesHeader && req.headers.cookie?.includes(`${cookieName}=`);

    if (shouldClearCookie) {
      res.clearCookie(cookieName, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
      });
    }
  }
}
