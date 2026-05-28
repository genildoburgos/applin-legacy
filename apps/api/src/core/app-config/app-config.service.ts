import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppConfigResponseDto } from './dto/app-config-response.dto';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

const SUPPORT_WHATSAPP_URL_FALLBACK = 'https://wa.me/558796561296';
const SUPPORT_AUTH_REQUIRED_MESSAGE =
  'Faça login para acessar o link de suporte.';

@Injectable()
export class AppConfigService {
  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService,
  ) { }

  async getPublicConfig(token?: string): Promise<AppConfigResponseDto> {
    let isElite = false;

    if (token) {
      try {
        const payload = await this.jwtService.verifyAsync(token, {
          secret: this.configService.get<string>('JWT_SECRET'),
        });
        if (payload?.sub) {
          isElite = true; // For now, all authenticated users get support access
        }
      } catch {
        // Ignorar token inválido em rota pública
      }
    }

    const supportUrl = isElite ? this.readSupportUrl() : null;
    const supportMessage = isElite ? null : SUPPORT_AUTH_REQUIRED_MESSAGE;
    const billingPackages = this.readBillingPackages();
    const microSaasPrice = this.readMicroSaasPrice();

    return {
      supportUrl,
      supportMessage,
      billingPackages,
      microSaasPrice,
    };
  }

  private readSupportUrl(): string | null {
    const value = this.configService.get<string>('SUPPORT_WHATSAPP_URL');
    const normalized = value?.trim();
    return normalized || SUPPORT_WHATSAPP_URL_FALLBACK;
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

  private readMicroSaasPrice(): number {
    const rawPrice = this.configService.get<string>('BILLING_MICRO_SAAS_PRICE');
    if (rawPrice) {
      const parsed = parseFloat(rawPrice);
      if (!isNaN(parsed) && parsed > 0) {
        return parsed;
      }
    }
    return 9.90;
  }
}
