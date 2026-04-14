import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppConfigResponseDto } from './dto/app-config-response.dto';

@Injectable()
export class AppConfigService {
  constructor(private readonly configService: ConfigService) {}

  getPublicConfig(): AppConfigResponseDto {
    const supportUrl = this.readSupportUrl();
    const billingPackages = this.readBillingPackages();

    return {
      supportUrl,
      billingPackages,
    };
  }

  private readSupportUrl(): string | null {
    const value = this.configService.get<string>('SUPPORT_WHATSAPP_URL');
    const normalized = value?.trim();
    return normalized ? normalized : null;
  }

  private readBillingPackages(): Record<string, unknown> {
    const raw = this.configService.get<string>('BILLING_PACKAGES_JSON');
    if (!raw) {
      throw new InternalServerErrorException(
        'BILLING_PACKAGES_JSON is not configured',
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new InternalServerErrorException(
        'BILLING_PACKAGES_JSON is not valid JSON',
      );
    }

    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      throw new InternalServerErrorException(
        'BILLING_PACKAGES_JSON must be a JSON object',
      );
    }

    return parsed as Record<string, unknown>;
  }
}
