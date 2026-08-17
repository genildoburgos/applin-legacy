import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Post,
  Query,
  Req,
  UnauthorizedException,
  Param,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import type { Request } from 'express';
import { BillingService } from './billing.service';
import { StripeService } from './stripe.service';
import { CreatePublicCheckoutDto } from './dto/create-public-checkout.dto';

@ApiTags('billing')
@Controller('billing')
export class BillingController {
  constructor(
    private readonly billingService: BillingService,
    private readonly stripeService: StripeService,
  ) {}

  @Post('public-checkout')
  @ApiOperation({ summary: 'Criar preferência de pagamento no Mercado Pago para o micro-saas' })
  @ApiResponse({ status: 201, description: 'Checkout preference criada' })
  async publicCheckout(@Body() dto: CreatePublicCheckoutDto) {
    this.trace('BILLING_PUBLIC_CHECKOUT_REQUEST', {
      email: dto.email,
      resumeId: dto.resumeId,
      hasPublicEditToken: Boolean(dto.publicEditToken),
      returnUrl: dto.returnUrl ?? null,
      hasCoupon: Boolean(dto.couponCode),
      billingRegion: dto.billingRegion,
    });

    if (dto.billingRegion === 'US') {
      return this.stripeService.createStripeCheckoutSession(dto);
    }

    const checkoutArgs = [
      dto.email,
      dto.resumeId,
      dto.publicEditToken ?? '',
      dto.returnUrl,
      dto.utmSource,
      dto.utmMedium,
      dto.utmCampaign,
      dto.couponCode,
      dto.uiLanguage,
      dto.attribution ?? {
        firstTouch: dto.firstTouch,
        lastTouch: dto.lastTouch,
        landingPage: dto.landingPage,
        referrer: dto.referrer,
      },
      dto.offerCode ?? dto.offerId,
    ] as const;
    if (!dto.planId) return this.billingService.createMicroSaasPreference(...checkoutArgs);
    return this.billingService.createMicroSaasPreference(
      dto.email,
      dto.resumeId,
      dto.publicEditToken ?? '',
      dto.returnUrl,
      dto.utmSource,
      dto.utmMedium,
      dto.utmCampaign,
      dto.couponCode,
      dto.uiLanguage,
      dto.attribution ?? {
        firstTouch: dto.firstTouch,
        lastTouch: dto.lastTouch,
        landingPage: dto.landingPage,
        referrer: dto.referrer,
      },
      dto.offerCode ?? dto.offerId,
      dto.planId,
    );
  }

  @Get('public-status/:paymentId')
  @ApiOperation({ summary: 'Obter status da transação de pagamento pública (legado)' })
  @ApiResponse({ status: 200, description: 'Status retornado com sucesso' })
  async publicStatus(@Param('paymentId') paymentId: string) {
    if (!paymentId) {
      throw new BadRequestException('paymentId is required');
    }
    return this.billingService.getTransactionStatus(paymentId);
  }

  @Get('public-order/:orderId')
  @ApiOperation({ summary: 'Obter status do pedido pelo orderId interno (ord_xxx)' })
  @ApiResponse({ status: 200, description: 'Status do pedido retornado com sucesso' })
  async publicOrder(@Param('orderId') orderId: string) {
    if (!orderId) {
      throw new BadRequestException('orderId is required');
    }
    return this.billingService.getTransactionStatus(orderId);
  }

  @Get('public-order/:orderId/progress')
  @ApiOperation({ summary: 'Obter progresso mínimo do pedido com validação de token' })
  @ApiResponse({ status: 200, description: 'Progresso do pedido retornado com sucesso' })
  async publicOrderProgress(
    @Param('orderId') orderId: string,
    @Headers('x-resume-edit-token') editToken?: string,
  ) {
    if (!orderId) {
      throw new BadRequestException('orderId is required');
    }
    return this.billingService.getTransactionProgressWithTokenValidation(orderId, editToken);
  }

  @Post('public-order/:orderId/regenerate-files')
  @ApiOperation({ summary: 'Regenerar arquivos de um pedido completo aprovado' })
  @ApiResponse({ status: 200, description: 'Arquivos regenerados e status retornado' })
  async regeneratePublicOrderFiles(@Param('orderId') orderId: string) {
    if (!orderId) {
      throw new BadRequestException('orderId is required');
    }
    return this.billingService.regenerateApprovedOrderFiles(orderId);
  }

  @Post('stripe-webhook')
  @SkipThrottle()
  @HttpCode(200)
  @ApiOperation({ summary: 'Webhook público do Stripe' })
  @ApiResponse({ status: 200, description: 'Webhook processado' })
  async stripeWebhook(
    @Req() req: Request & { rawBody?: Buffer },
    @Headers('stripe-signature') signature?: string,
  ) {
    if (!signature) {
      throw new BadRequestException('Missing stripe-signature header');
    }
    const rawBody = req.rawBody;
    if (!rawBody) {
      throw new BadRequestException('Missing raw body');
    }
    return this.stripeService.handleStripeWebhook(signature, rawBody);
  }

  @Get('webhook')
  @HttpCode(200)
  @ApiOperation({ summary: 'Verificar disponibilidade do webhook do Mercado Pago' })
  @ApiResponse({ status: 200, description: 'Webhook disponível' })
  webhookHealth(): { received: true } {
    return { received: true };
  }

  @Post('webhook')
  @SkipThrottle()
  @HttpCode(200)
  @ApiOperation({ summary: 'Webhook público do Mercado Pago (payment)' })
  @ApiResponse({ status: 200, description: 'Webhook processado' })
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

    const typeFromBody = this.pickString(normalizedBody.type);
    const typeFromQuery =
      this.pickString(normalizedQuery.type) ??
      this.pickString(normalizedQuery.topic);
    const dataIdFromQueryValue =
      dataIdFromQuery ?? this.pickString(normalizedQuery['data.id']);
    const idFromBodyData = this.pickNestedString(normalizedBody.data, 'id');
    const idFromBody = this.pickString(normalizedBody.id);
    const idFromQuery = this.pickString(normalizedQuery.id);

    const type = typeFromBody ?? typeFromQuery ?? '';
    const paymentId = dataIdFromQueryValue ?? idFromBodyData ?? idFromBody ?? idFromQuery ?? '';
    const requestId = xRequestId;

    if (type !== 'payment') {
      this.trace('BILLING_WEBHOOK_PAYMENT_IGNORED', {
        requestId,
        type,
        paymentId: paymentId || null,
        reason: 'non_payment_event',
      });
      this.billingService.processWebhookNotificationInBackground({
        type,
        data: { id: paymentId },
        requestId,
      });
      return { received: true, credited: false };
    }

    const skipSignatureValidation =
      this.billingService.shouldSkipWebhookSignatureValidation();

    const isValidSignature = skipSignatureValidation
      ? true
      : this.billingService.validateMercadoPagoWebhookSignature({
          xSignature,
          xRequestId: requestId,
          dataId: dataIdFromQueryValue || undefined,
        });
    if (!isValidSignature) {
      this.trace('BILLING_WEBHOOK_SIGNATURE_INVALID', {
        requestId: requestId ?? null,
        type,
        paymentId: paymentId || null,
        hasSignature: Boolean(xSignature),
      });
      throw new UnauthorizedException('Invalid Mercado Pago webhook signature');
    }

    this.trace('BILLING_WEBHOOK_REQUEST', {
      requestId,
      type,
      paymentId,
      route: req.originalUrl ?? req.url,
      signatureValidationSkipped: skipSignatureValidation,
    });

    if (!paymentId) {
      this.trace('BILLING_WEBHOOK_PAYMENT_IGNORED', {
        requestId,
        type,
        paymentId: paymentId || null,
        reason: 'missing_payment_id',
      });
      return this.billingService.handleWebhookNotification({
        type,
        data: { id: paymentId },
        requestId,
      });
    }

    this.billingService.processWebhookNotificationInBackground({
      type,
      data: { id: paymentId },
      requestId,
    });
    return { received: true, credited: false };
  }

  private pickString(
    value: string | string[] | Record<string, unknown> | unknown,
  ): string | undefined {
    if (typeof value === 'string') {
      return value;
    }
    if (typeof value === 'number') {
      return String(value);
    }
    if (Array.isArray(value) && value.length > 0) {
      const firstValue = value[0];
      if (typeof firstValue === 'string') {
        return firstValue;
      }
      if (typeof firstValue === 'number') {
        return String(firstValue);
      }
    }
    return undefined;
  }

  private pickNestedString(
    value: unknown,
    key: string,
  ): string | undefined {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return undefined;
    }
    const nestedValue = (value as Record<string, unknown>)[key];
    return this.pickString(nestedValue);
  }

  private trace(_event: string, _data: Record<string, unknown>): void {
  }
}
