import { Module } from '@nestjs/common';
import { DynamoDBModule } from '../../infrastructure/database/dynamodb.module';
import { EvolutionModule } from '../../infrastructure/whatsapp/evolution/evolution.module';
import { WhatsappController } from './whatsapp.controller';
import { WhatsappWebhookService } from './whatsapp-webhook.service';
import { WhatsappFunnelService } from './whatsapp-funnel.service';
import { AgentDemoModule } from '../agent-demo/agent-demo.module';
import { WhatsappSandboxController } from './whatsapp-sandbox.controller';

@Module({ imports: [DynamoDBModule, EvolutionModule, AgentDemoModule], controllers: [WhatsappController, WhatsappSandboxController], providers: [WhatsappWebhookService, WhatsappFunnelService], exports: [WhatsappWebhookService] })
export class WhatsappModule {}
