import { BadRequestException, Body, Controller, Get, HttpCode, NotFoundException, Post, Query, Res } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiProduces, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Response } from 'express';
import { randomUUID } from 'node:crypto';
import { EvolutionSandboxStore, type SandboxSession } from '../../infrastructure/whatsapp/evolution/evolution-sandbox.store';
import { EvolutionWebhookNormalizer } from '../../infrastructure/whatsapp/evolution/evolution-webhook.normalizer';
import { WhatsappFunnelService } from './whatsapp-funnel.service';
import { WhatsappWebhookService } from './whatsapp-webhook.service';
import { WhatsappSandboxIdentityDto, WhatsappSandboxMessageDto } from './dto/whatsapp-sandbox-message.dto';
import { WhatsappSandboxSendResponseDto, WhatsappSandboxSessionResponseDto } from './dto/whatsapp-sandbox-response.dto';
import { WHATSAPP_SANDBOX_HTML } from './whatsapp-sandbox.view';

@ApiTags('whatsapp-sandbox')
@Controller('whatsapp/sandbox')
@SkipThrottle()
export class WhatsappSandboxController {
  constructor(
    private readonly store: EvolutionSandboxStore,
    private readonly normalizer: EvolutionWebhookNormalizer,
    private readonly webhook: WhatsappWebhookService,
    private readonly funnel: WhatsappFunnelService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Abrir a interface web de teste do WhatsApp' })
  @ApiProduces('text/html')
  @ApiResponse({ status: 200, description: 'Interface HTML do laboratório de WhatsApp.' })
  @ApiResponse({ status: 404, description: 'Sandbox desabilitado ou indisponível neste ambiente.' })
  page(@Res() response: Response): void {
    this.assertEnabled();
    response.type('html').send(WHATSAPP_SANDBOX_HTML);
  }

  @Get('api/session')
  @ApiOperation({ summary: 'Consultar a sessão atual do simulador' })
  @ApiQuery({ name: 'instance', required: true, example: 'applin-homolog', description: 'Instância simulada da Evolution API.' })
  @ApiQuery({ name: 'number', required: true, example: '5587999999999', description: 'Número do contato de teste.' })
  @ApiResponse({ status: 200, description: 'Sessão e histórico da conversa.', type: WhatsappSandboxSessionResponseDto })
  @ApiResponse({ status: 400, description: 'Instância ou número inválido.' })
  @ApiResponse({ status: 404, description: 'Sandbox desabilitado.' })
  async session(@Query('instance') instance?: string, @Query('number') number?: string) {
    this.assertEnabled();
    const identity = this.identity(instance, number);
    return this.present(await this.store.get(identity.instance, identity.number));
  }

  @Post('api/session/clear')
  @HttpCode(200)
  @ApiOperation({ summary: 'Limpar o histórico visual da sessão' })
  @ApiBody({ type: WhatsappSandboxIdentityDto })
  @ApiResponse({ status: 200, description: 'Histórico removido; o identificador da sessão é preservado.', type: WhatsappSandboxSessionResponseDto })
  @ApiResponse({ status: 400, description: 'Instância ou número inválido.' })
  @ApiResponse({ status: 404, description: 'Sandbox desabilitado.' })
  async clear(@Body() body: WhatsappSandboxIdentityDto) {
    this.assertEnabled();
    const identity = this.identity(body.instance, body.number);
    return this.present(await this.store.clear(identity.instance, identity.number));
  }

  @Post('api/session/new')
  @HttpCode(200)
  @ApiOperation({ summary: 'Iniciar uma nova sessão de teste' })
  @ApiBody({ type: WhatsappSandboxIdentityDto })
  @ApiResponse({ status: 200, description: 'Nova sessão criada e marcador de primeiro contato removido.', type: WhatsappSandboxSessionResponseDto })
  @ApiResponse({ status: 400, description: 'Instância ou número inválido.' })
  @ApiResponse({ status: 404, description: 'Sandbox desabilitado.' })
  async newSession(@Body() body: WhatsappSandboxIdentityDto) {
    this.assertEnabled();
    const identity = this.identity(body.instance, body.number);
    await this.funnel.resetSession(identity.instance, `${identity.number}@s.whatsapp.net`);
    return this.present(await this.store.newSession(identity.instance, identity.number));
  }

  @Post('api/message')
  @HttpCode(200)
  @ApiOperation({ summary: 'Enviar uma mensagem simulando um evento recebido pelo WhatsApp' })
  @ApiBody({ type: WhatsappSandboxMessageDto })
  @ApiResponse({ status: 200, description: 'Mensagem normalizada e processada pelo funil.', type: WhatsappSandboxSendResponseDto })
  @ApiResponse({ status: 400, description: 'Mensagem, instância ou número inválido.' })
  @ApiResponse({ status: 404, description: 'Sandbox desabilitado.' })
  @ApiResponse({ status: 500, description: 'Falha ao persistir ou processar a mensagem.' })
  async message(@Body() body: WhatsappSandboxMessageDto) {
    this.assertEnabled();
    const identity = this.identity(body.instance, body.number);
    const session = await this.store.get(identity.instance, identity.number);
    const messageId = randomUUID();
    const payload = {
      event: 'MESSAGES_UPSERT',
      instance: identity.instance,
      data: {
        key: { id: messageId, remoteJid: `${identity.number}@s.whatsapp.net`, fromMe: false },
        pushName: body.pushName ?? 'Contato de teste',
        message: { conversation: body.text.trim() },
      },
    };
    const normalized = this.normalizer.normalize(payload);
    if (!normalized.message) throw new BadRequestException('Não foi possível normalizar a mensagem de teste');
    const messageWithSession = { ...normalized.message, conversationId: session.sessionId };
    await this.store.appendIncoming({ instance: identity.instance, number: identity.number, text: body.text.trim() });
    const result = await this.webhook.receive(
      { ...normalized, message: messageWithSession },
      process.env.WHATSAPP_WEBHOOK_SECRET,
      { waitForProcessing: true },
    );
    return { ...result, ...this.present(await this.store.get(identity.instance, identity.number)) };
  }

  private present(session: SandboxSession) {
    return { ...session, mode: process.env.WHATSAPP_FUNNEL_MODE ?? 'presentation' };
  }

  private identity(instance?: string, number?: string): { instance: string; number: string } {
    this.assertEnabled();
    const normalizedInstance = (instance ?? '').trim();
    const normalizedNumber = (number ?? '').replace(/\D/g, '');
    if (!normalizedInstance || normalizedInstance.length > 100 || normalizedNumber.length < 8 || normalizedNumber.length > 20) {
      throw new BadRequestException('Informe uma instância e um número de teste válido');
    }
    return { instance: normalizedInstance, number: normalizedNumber };
  }

  private assertEnabled(): void {
    if (process.env.NODE_ENV === 'production' || process.env.WHATSAPP_SANDBOX_ENABLED !== 'true') throw new NotFoundException();
  }
}
