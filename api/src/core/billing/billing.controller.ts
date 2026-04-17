import {
  Body,
  Controller,
  Get,
  HttpCode,
  InternalServerErrorException,
  Post,
  Query,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { createHmac, timingSafeEqual } from 'crypto';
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
      this.trace('BILLING_WEBHOOK_SIGNATURE_VALIDATION_NOT_REQUIRED', {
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

    this.verifyWebhookSignature(req, paymentId);

    return this.billingService.handleWebhookNotification({
      type,
      data: { id: paymentId },
      requestId,
    });
  }

  private verifyWebhookSignature(req: Request, notificationId: string): void {
    const skipSignatureValidation =
      (process.env.BILLING_SKIP_WEBHOOK_SIGNATURE ?? '').toLowerCase() ===
      'true';
    const isProduction =
      (process.env.NODE_ENV ?? 'development').toLowerCase() === 'production';

    if (skipSignatureValidation && !isProduction) {
      this.trace('BILLING_WEBHOOK_SIGNATURE_VALIDATION_SKIPPED', {
        requestId: this.pickString(req.headers['x-request-id']) ?? null,
        notificationId,
      });
      return;
    }

    const signatureSecret =
      process.env.MERCADO_PAGO_WEBHOOK_SIGNATURE_KEY?.trim() ||
      process.env.MERCADO_PAGO_WEBHOOK_SECRET?.trim();
    if (!signatureSecret) {
      throw new InternalServerErrorException(
        'MERCADO_PAGO_WEBHOOK_SIGNATURE_KEY is not configured',
      );
    }

    const requestId = this.pickString(req.headers['x-request-id']);
    const signatureHeader = this.pickString(req.headers['x-signature']);
    this.trace('BILLING_WEBHOOK_SIGNATURE_VALIDATION_START', {
      requestId: requestId ?? null,
      notificationId,
      hasSignatureHeader: Boolean(signatureHeader),
    });
    if (!requestId || !signatureHeader) {
      throw new UnauthorizedException('Invalid Mercado Pago webhook signature');
    }

    const parts = this.parseSignatureHeader(signatureHeader);
    if (!parts.ts || !parts.v1) {
      throw new UnauthorizedException('Invalid Mercado Pago webhook signature');
    }

    const manifest = `id:${notificationId};request-id:${requestId};ts:${parts.ts};`;
    const expectedDigest = createHmac('sha256', signatureSecret)
      .update(manifest)
      .digest('hex');

    if (!this.safeHexEquals(expectedDigest, parts.v1)) {
      throw new UnauthorizedException('Invalid Mercado Pago webhook signature');
    }

    this.trace('BILLING_WEBHOOK_SIGNATURE_VALIDATION_SUCCESS', {
      requestId,
      notificationId,
      ts: parts.ts,
    });
  }

  private parseSignatureHeader(value: string): { ts?: string; v1?: string } {
    const parsed: { ts?: string; v1?: string } = {};
    for (const part of value.split(',')) {
      const [rawKey, rawVal] = part.split('=');
      const key = rawKey?.trim().toLowerCase();
      const val = rawVal?.trim();
      if (!key || !val) {
        continue;
      }
      if (key === 'ts') {
        parsed.ts = val;
      }
      if (key === 'v1') {
        parsed.v1 = val.toLowerCase();
      }
    }
    return parsed;
  }

  private safeHexEquals(expectedHex: string, providedHex: string): boolean {
    if (
      expectedHex.length === 0 ||
      providedHex.length === 0 ||
      expectedHex.length !== providedHex.length ||
      expectedHex.length % 2 !== 0
    ) {
      return false;
    }

    try {
      const expected = Buffer.from(expectedHex, 'hex');
      const provided = Buffer.from(providedHex, 'hex');
      if (expected.length !== provided.length) {
        return false;
      }
      return timingSafeEqual(expected, provided);
    } catch {
      return false;
    }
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

  private trace(event: string, data: Record<string, unknown>): void {
  }
}
