import {
  Controller,
  Post,
  Get,
  Body,
  Query,
  Res,
  ValidationPipe,
  BadRequestException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { ConfigService } from '@nestjs/config';
import { EmailCampaignsService } from './email-campaigns.service';
import { CampaignInteractionDto } from './dto/campaign-interaction.dto';

@ApiTags('email-campaigns')
@Controller('email-campaigns')
export class EmailCampaignsController {
  constructor(
    private readonly emailCampaignsService: EmailCampaignsService,
    private readonly configService: ConfigService,
  ) {}

  @Post('interact')
  @ApiOperation({ summary: 'Registrar interação/feedback do cliente na campanha de e-mail' })
  @ApiResponse({ status: 201, description: 'Interação registrada com sucesso.' })
  async interact(
    @Body(new ValidationPipe({ transform: true, whitelist: true }))
    body: CampaignInteractionDto,
  ): Promise<{ success: boolean }> {
    await this.emailCampaignsService.registerInteraction(
      body.campaignId,
      body.answer,
      body.reason,
    );
    return { success: true };
  }

  @Get('unsubscribe')
  @ApiOperation({
    summary: 'Cancelar inscrição de e-mails de campanha via token HMAC',
    description:
      'Verifica o token assinado, cancela todas as campanhas ativas do e-mail e redireciona para a página de confirmação no frontend.',
  })
  @ApiQuery({ name: 'token', description: 'Token HMAC-SHA256 gerado para o e-mail do destinatário' })
  @ApiResponse({ status: 302, description: 'Redireciona para a página de confirmação.' })
  @ApiResponse({ status: 400, description: 'Token inválido ou ausente.' })
  async unsubscribe(
    @Query('token') token: string,
    @Res() res: Response,
  ): Promise<void> {
    const frontendUrl =
      this.configService.get<string>('FRONTEND_URL') ?? 'https://applin.com.br';

    if (!token) {
      throw new BadRequestException('Token de cancelamento ausente.');
    }

    const email = await this.emailCampaignsService.unsubscribeByToken(token);

    if (!email) {
      // Token inválido — redireciona para página de erro no frontend
      res.redirect(`${frontendUrl}/unsubscribe?status=invalid`);
      return;
    }

    // Sucesso — redireciona para página de confirmação
    res.redirect(`${frontendUrl}/unsubscribe?status=success`);
  }

  @Post('unsubscribe')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cancelar inscrição de e-mails de campanha via POST (RFC 8058)',
    description:
      'Processa o cancelamento de inscrição disparado em segundo plano por provedores de e-mail (Gmail/Yahoo) via POST.',
  })
  @ApiQuery({ name: 'token', description: 'Token HMAC-SHA256 gerado para o e-mail do destinatário' })
  @ApiResponse({ status: 200, description: 'Cancelamento realizado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Token inválido ou ausente.' })
  async unsubscribePost(
    @Query('token') token: string,
  ): Promise<{ success: boolean }> {
    if (!token) {
      throw new BadRequestException('Token de cancelamento ausente.');
    }

    const email = await this.emailCampaignsService.unsubscribeByToken(token);

    if (!email) {
      throw new BadRequestException('Token inválido ou expirado.');
    }

    return { success: true };
  }
}

