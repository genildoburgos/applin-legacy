import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';
import { ConfigResponseDto } from './dto/config-response.dto';
import { PLAN_CATALOG } from '../kits/catalog/plan.catalog';

const SUPPORT_WHATSAPP_URL_FALLBACK = 'https://wa.me/558796561296';

@Injectable()
export class ConfigService {
  constructor(private readonly env: NestConfigService) {}

  async getPublicConfig(): Promise<ConfigResponseDto> {
    const rawPrice = this.env.get<string>('BILLING_MICRO_SAAS_PRICE');
    const parsedPrice = rawPrice ? parseFloat(rawPrice) : NaN;
    const microSaasPrice = Number.isFinite(parsedPrice) && parsedPrice > 0
      ? parsedPrice
      : 19.00;

    return {
      supportUrl: this.env.get<string>('SUPPORT_WHATSAPP_URL')?.trim() || SUPPORT_WHATSAPP_URL_FALLBACK,
      supportMessage: null,
      microSaasPrice,
      plans: Object.values(PLAN_CATALOG).map((plan) => ({
        id: plan.id,
        name: plan.name,
        priceInCents: plan.priceInCents,
      })),
    };
  }
}
