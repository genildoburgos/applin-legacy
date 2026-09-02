import { Module } from '@nestjs/common';
import { EvolutionClientService } from './evolution-client.service';
import { EvolutionWebhookNormalizer } from './evolution-webhook.normalizer';
import { EvolutionSandboxStore } from './evolution-sandbox.store';

@Module({ providers: [EvolutionClientService, EvolutionWebhookNormalizer, EvolutionSandboxStore, { provide: 'WHATSAPP_PROVIDER', useExisting: EvolutionClientService }], exports: [EvolutionClientService, EvolutionWebhookNormalizer, EvolutionSandboxStore, 'WHATSAPP_PROVIDER'] })
export class EvolutionModule {}
