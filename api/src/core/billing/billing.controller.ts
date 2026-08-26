import {
  Body,
  Controller,
  Headers,
  HttpCode,
  Post,
  Query,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Request } from 'express';
import { BillingService } from './billing.service';
import { CreatePublicCheckoutDto } from './dto/create-public-checkout.dto';

@ApiTags('billing')
@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('public-checkout')
  @ApiOperation({ summary: 'Criar preferência de pagamento no Mercado Pago' })
  @ApiResponse({ status: 201, description: 'Checkout criado' })
  async publicCheckout(@Body() dto: CreatePublicCheckoutDto) {
    return this.billingService.createMicroSaasPreference({
      email: dto.email,
      resumeId: dto.resumeId,
      returnUrl: dto.returnUrl,
      utmSource: dto.utmSource,
      utmMedium: dto.utmMedium,
      utmCampaign: dto.utmCampaign,
      couponCode: dto.couponCode,
      uiLanguage: dto.uiLanguage,
      attribution: dto.attribution ?? {
        firstTouch: dto.firstTouch,
        lastTouch: dto.lastTouch,
        landingPage: dto.landingPage,
        referrer: dto.referrer,
      },
      offerId: dto.offerCode ?? dto.offerId,
      productId: dto.productId,
      planId: dto.planId,
    });
  }

  @Post('webhook')
  @SkipThrottle()
  @HttpCode(200)
  @ApiOperation({ summary: 'Webhook público do Mercado Pago' })
  @ApiResponse({ status: 200, description: 'Webhook recebido' })
  async webhook(
    @Req() req: Request,
    @Body() body: Record<string, unknown>,
    @Query() query: Record<string, string | string[] | undefined>,
    @Headers('x-signature') xSignature?: string,
    @Headers('x-request-id') xRequestId?: string,
    @Query('data.id') dataIdFromQuery?: string,
  ) {
    const normalizedBody = body ?? {};
    const normalizedQuery = query ?? {};
    const type =
      this.pickString(normalizedBody.type) ??
      this.pickString(normalizedQuery.type) ??
      this.pickString(normalizedQuery.topic) ??
      '';
    const paymentId =
      dataIdFromQuery ??
      this.pickString(normalizedQuery['data.id']) ??
      this.pickNestedString(normalizedBody.data, 'id') ??
      this.pickString(normalizedBody.id) ??
      this.pickString(normalizedQuery.id) ??
      '';

    if (type !== 'payment') {
      return { received: true, credited: false };
    }

    const skipSignatureValidation =
      this.billingService.shouldSkipWebhookSignatureValidation();
    const isValidSignature = skipSignatureValidation
      ? true
      : this.billingService.validateMercadoPagoWebhookSignature({
          xSignature,
          xRequestId,
          dataId: dataIdFromQuery ?? paymentId,
        });

    if (!isValidSignature) {
      throw new UnauthorizedException('Invalid Mercado Pago webhook signature');
    }

    void req;
    await this.billingService.enqueueWebhookNotification({
      type,
      data: { id: paymentId },
      requestId: xRequestId,
    });
    return { received: true, credited: false };
  }

  private pickString(value: unknown): string | undefined {
    if (typeof value === 'string' || typeof value === 'number') {
      return String(value);
    }
    if (Array.isArray(value) && value.length > 0) {
      return this.pickString(value[0]);
    }
    return undefined;
  }

  private pickNestedString(value: unknown, key: string): string | undefined {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return undefined;
    }
    return this.pickString((value as Record<string, unknown>)[key]);
  }
}
