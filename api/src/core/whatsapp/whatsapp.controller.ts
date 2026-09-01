import { Body, Controller, Headers, HttpCode, Param, Post, UnauthorizedException } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { EvolutionWebhookNormalizer } from '../../infrastructure/whatsapp/evolution/evolution-webhook.normalizer';
import { WhatsappWebhookService } from './whatsapp-webhook.service';

@ApiExcludeController()
@Controller('integrations/whatsapp/evolution')
export class WhatsappController {
  constructor(private readonly webhook: WhatsappWebhookService, private readonly normalizer: EvolutionWebhookNormalizer) {}
  @Post('webhook')
  @Post('webhook/:event')
  @SkipThrottle()
  @HttpCode(202)
  async receive(@Body() payload: unknown, @Param('event') event: string | undefined, @Headers('x-evolution-webhook-secret') secret: string | undefined, @Headers('authorization') authorization: string | undefined) {
    const webhookSecret = secret ?? (authorization?.startsWith('Bearer ') ? authorization.slice(7) : undefined);
    try { return await this.webhook.receive(this.normalizer.normalize(payload, event), webhookSecret); }
    catch (error) { if (error instanceof Error && error.message === 'WHATSAPP_WEBHOOK_UNAUTHORIZED') throw new UnauthorizedException(); throw error; }
  }
}
