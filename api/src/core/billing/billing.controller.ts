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
    return this.billingService.getHistory(authUser.id, query);
  }

  @Post('checkout')
  @ApiOperation({ summary: 'Criar preferência de pagamento no Mercado Pago' })
  @ApiResponse({ status: 201, description: 'Checkout preference criada' })
  async checkout(@Req() req: Request, @Body() dto: CreateCheckoutDto) {
    const authUser = req.user as { id: string };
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
    this.verifyWebhookSecret(req, normalizedQuery);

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

    return this.billingService.handleWebhookNotification({
      type,
      data: { id: paymentId },
      requestId,
    });
  }

  private verifyWebhookSecret(
    req: Request,
    query: Record<string, string | string[] | undefined>,
  ): void {
    const expectedSecret =
      process.env.MERCADO_PAGO_WEBHOOK_SECRET?.trim() ||
      process.env.BILLING_WEBHOOK_SECRET?.trim();

    if (!expectedSecret) {
      throw new InternalServerErrorException(
        'MERCADO_PAGO_WEBHOOK_SECRET is not configured',
      );
    }

    const headerSecret = this.pickString(req.headers['x-webhook-secret']);
    const querySecret = this.pickString(query.secret);
    const providedSecret = headerSecret ?? querySecret;

    if (!providedSecret || providedSecret !== expectedSecret) {
      throw new UnauthorizedException('Invalid webhook secret');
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
}
