import { Module } from '@nestjs/common';
import { EvolutionClientService } from './evolution-client.service';
import { EvolutionWebhookNormalizer } from './evolution-webhook.normalizer';

@Module({ providers: [EvolutionClientService, EvolutionWebhookNormalizer, { provide: 'WHATSAPP_PROVIDER', useExisting: EvolutionClientService }], exports: [EvolutionClientService, EvolutionWebhookNormalizer, 'WHATSAPP_PROVIDER'] })
export class EvolutionModule {}
