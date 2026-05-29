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
  UseGuards,
  Param,
  BadRequestException,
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
import { CreatePublicCheckoutDto } from './dto/create-public-checkout.dto';
import { GetBillingHistoryQueryDto } from './dto/get-billing-history-query.dto';

@ApiTags('billing')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard)
@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Public()
  @Post('public-checkout')
  @ApiOperation({ summary: 'Criar preferência de pagamento no Mercado Pago para o micro-saas' })
  @ApiResponse({ status: 201, description: 'Checkout preference criada' })
  async publicCheckout(@Body() dto: CreatePublicCheckoutDto) {
    this.trace('BILLING_PUBLIC_CHECKOUT_REQUEST', {
      email: dto.email,
      resumeId: dto.resumeId,
      hasPublicEditToken: Boolean(dto.publicEditToken),
      returnUrl: dto.returnUrl ?? null,
    });
    return this.billingService.createMicroSaasPreference(
      dto.email,
      dto.resumeId,
      dto.publicEditToken,
      dto.returnUrl,
    );
  }

  @Public()
  @Get('public-status/:paymentId')
  @ApiOperation({ summary: 'Obter status da transação de pagamento pública (legado)' })
  @ApiResponse({ status: 200, description: 'Status retornado com sucesso' })
  @ApiResponse({ status: 403, description: 'Token inválido ou ausente' })
  async publicStatus(
    @Param('paymentId') paymentId: string,
    @Headers('x-resume-edit-token') publicEditToken?: string,
  ) {
    if (!paymentId) {
      throw new BadRequestException('paymentId is required');
    }
    return this.billingService.getTransactionStatusWithTokenValidation(
      paymentId,
      publicEditToken,
    );
  }

  @Public()
  @Get('public-order/:orderId')
  @ApiOperation({ summary: 'Obter status do pedido pelo orderId interno (ord_xxx)' })
  @ApiResponse({ status: 200, description: 'Status do pedido retornado com sucesso' })
  @ApiResponse({ status: 403, description: 'Token inválido ou ausente' })
  async publicOrder(
    @Param('orderId') orderId: string,
    @Headers('x-resume-edit-token') publicEditToken?: string,
  ) {
    if (!orderId) {
      throw new BadRequestException('orderId is required');
    }
    return this.billingService.getTransactionStatusWithTokenValidation(
      orderId,
      publicEditToken,
    );
  }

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
      returnUrl: dto.returnUrl ?? null,
    });
    return this.billingService.createCheckoutPreference(
      authUser.id,
      dto.packageId,
      dto.returnUrl,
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
      return this.billingService.handleWebhookNotification({
        type,
        data: { id: paymentId },
        requestId,
      });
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

  private trace(_event: string, _data: Record<string, unknown>): void {
  }
}
