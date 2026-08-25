import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppConfigResponseDto } from './dto/app-config-response.dto';
import { PLAN_CATALOG } from '../kits/catalog/plan.catalog';

const SUPPORT_WHATSAPP_URL_FALLBACK = 'https://wa.me/558796561296';

@Injectable()
export class AppConfigService {
  constructor(
    private readonly configService: ConfigService,
  ) { }

  async getPublicConfig(): Promise<AppConfigResponseDto> {
    const supportUrl = this.readSupportUrl();
    const supportMessage = null;
    const microSaasPrice = this.readMicroSaasPrice();
    const plans = Object.values(PLAN_CATALOG).map((plan) => ({
      id: plan.id,
      name: plan.name,
      priceInCents: plan.priceInCents,
    }));

    return {
      supportUrl,
      supportMessage,
      microSaasPrice,
      plans,
    };
  }

  private readSupportUrl(): string | null {
    const value = this.configService.get<string>('SUPPORT_WHATSAPP_URL');
    const normalized = value?.trim();
    return normalized || SUPPORT_WHATSAPP_URL_FALLBACK;
  }

  private readMicroSaasPrice(): number {
    const raw = this.configService.get<string>('BILLING_MICRO_SAAS_PRICE');
    const parsed = raw ? parseFloat(raw) : NaN;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 19.00;
  }
}
