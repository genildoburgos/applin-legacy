import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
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
import { CreateCheckoutDto } from './dto/create-checkout.dto';
import { MercadoPagoWebhookDto } from './dto/mercado-pago-webhook.dto';

@ApiTags('billing')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard)
@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('checkout')
  @ApiOperation({ summary: 'Criar preferência de pagamento no Mercado Pago' })
  @ApiResponse({ status: 201, description: 'Checkout preference criada' })
  async checkout(@Req() req: Request, @Body() dto: CreateCheckoutDto) {
    const authUser = req.user as { id: string };
    return this.billingService.createCheckoutPreference(authUser.id, dto.packageId);
  }

  @Public()
  @Post('webhook')
  @HttpCode(200)
  @ApiOperation({ summary: 'Webhook público do Mercado Pago (payment)' })
  @ApiResponse({ status: 200, description: 'Webhook processado' })
  async webhook(@Req() req: Request, @Body() dto: MercadoPagoWebhookDto) {
    const headerValue = req.headers['x-request-id'];
    const requestId =
      typeof headerValue === 'string'
        ? headerValue
        : Array.isArray(headerValue)
          ? headerValue[0]
          : undefined;

    return this.billingService.handleWebhookNotification({
      type: dto.type,
      data: dto.data,
      requestId,
    });
  }
}
