import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { timingSafeEqual } from 'node:crypto';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { Public } from '../auth/public.decorator';
import { AuthGuard } from '../auth/guard/auth.guard';
import { BillingService } from './billing.service';
import { BillingHistoryResponseDto } from './dto/billing-history-response.dto';
import { CreateCheckoutDto } from './dto/create-checkout.dto';
import { GetBillingHistoryQueryDto } from './dto/get-billing-history-query.dto';

@ApiTags('billing')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard)
@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Get('history')
  @ApiOperation({ summary: 'Listar histórico de compras de créditos do usuário' })
  @ApiResponse({
    status: 200,
    description: 'Histórico retornado com sucesso',
    type: BillingHistoryResponseDto,
  })
  async history(
    @Req() req: Request,
    @Query() query: GetBillingHistoryQueryDto,
  ): Promise<BillingHistoryResponseDto> {
    const authUser = req.user as { id: string };
    this.trace('BILLING_HISTORY_REQUEST', {
      userId: authUser.id,
      limit: query.limit ?? null,
      cursor: query.cursor ?? null,
    });
    return this.billingService.getHistory(authUser.id, query);
  }

  @Post('checkout')
  @ApiOperation({ summary: 'Criar preferência de pagamento no Mercado Pago' })
  @ApiResponse({ status: 201, description: 'Checkout preference criada' })
  async checkout(@Req() req: Request, @Body() dto: CreateCheckoutDto) {
    const authUser = req.user as { id: string };
    this.trace('BILLING_CHECKOUT_REQUEST', {
      userId: authUser.id,
      packageId: dto.packageId,
    });
    return this.billingService.createCheckoutPreference(
      authUser.id,
      dto.packageId,
    );
  }

  @Public()
  @Post('webhook')
  @HttpCode(200)
  @ApiOperation({ summary: 'Webhook público do Mercado Pago (payment)' })
  @ApiResponse({ status: 200, description: 'Webhook processado' })
  async webhook(
    @Req() req: Request,
    @Body() body: Record<string, unknown>,
    @Query() query: Record<string, string | string[] | undefined>,
  ) {
    const normalizedBody = body ?? {};
    const normalizedQuery = query ?? {};

    const headerValue = req.headers['x-request-id'];
    const requestId =
      typeof headerValue === 'string'
        ? headerValue
        : Array.isArray(headerValue)
          ? headerValue[0]
          : undefined;
    this.assertWebhookSecret(req, normalizedQuery, requestId);

    const typeFromBody = this.pickString(normalizedBody.type);
    const idFromBodyData = this.pickNestedString(normalizedBody.data, 'id');
    const idFromBody = this.pickString(normalizedBody.id);
    const typeFromQuery =
      this.pickString(normalizedQuery.type) ??
      this.pickString(normalizedQuery.topic);
    const idFromQuery =
      this.pickString(normalizedQuery.id) ??
      this.pickString(normalizedQuery['data.id']);

    const type = typeFromBody ?? typeFromQuery ?? '';
    const paymentId = idFromBodyData ?? idFromBody ?? idFromQuery ?? '';
    this.trace('BILLING_WEBHOOK_REQUEST', {
      requestId,
      type,
      paymentId,
      route: req.originalUrl ?? req.url,
    });

    if (type !== 'payment' || !paymentId) {
      this.trace('BILLING_WEBHOOK_PAYMENT_IGNORED', {
        requestId,
        type,
        paymentId: paymentId || null,
        reason: type !== 'payment' ? 'non_payment_event' : 'missing_payment_id',
      });
      return this.billingService.handleWebhookNotification({
        type,
        data: { id: paymentId },
        requestId,
      });
    }

    return this.billingService.handleWebhookNotification({
      type,
      data: { id: paymentId },
      requestId,
    });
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

  private assertWebhookSecret(
    req: Request,
    query: Record<string, string | string[] | undefined>,
    requestId: string | undefined,
  ): void {
    const configuredSecret = process.env.BILLING_WEBHOOK_SECRET?.trim();
    if (!configuredSecret) {
      this.trace('BILLING_WEBHOOK_SECRET_NOT_CONFIGURED', {
        requestId,
        route: req.originalUrl ?? req.url,
      });
      throw new UnauthorizedException('Webhook secret is not configured');
    }

    const tokenFromQuery = this.pickString(query.secret);
    const headerValue = req.headers['x-webhook-secret'];
    const tokenFromHeader = this.pickString(headerValue);
    const providedSecret = tokenFromQuery ?? tokenFromHeader;
    if (!providedSecret || !this.secureEquals(providedSecret, configuredSecret)) {
      this.trace('BILLING_WEBHOOK_SECRET_INVALID', {
        requestId,
        hasQuerySecret: Boolean(tokenFromQuery),
        hasHeaderSecret: Boolean(tokenFromHeader),
      });
      throw new UnauthorizedException('Invalid webhook signature');
    }
  }

  private secureEquals(a: string, b: string): boolean {
    const aBuffer = Buffer.from(a, 'utf8');
    const bBuffer = Buffer.from(b, 'utf8');
    if (aBuffer.length !== bBuffer.length) {
      return false;
    }
    return timingSafeEqual(aBuffer, bBuffer);
  }

  private trace(event: string, data: Record<string, unknown>): void {
  }
}
