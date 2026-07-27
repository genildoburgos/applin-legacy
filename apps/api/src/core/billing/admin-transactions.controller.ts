import { Controller, Get, Query, UseGuards, Delete, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminAuthGuard } from '../auth/guard/admin-auth.guard';
import { BillingService } from './billing.service';

@ApiTags('admin/transactions')
@ApiBearerAuth('JWT')
@UseGuards(AdminAuthGuard)
@Controller('admin/transactions')
export class AdminTransactionsController {
  constructor(private readonly billingService: BillingService) {}

  @Get()
  @ApiOperation({
    summary: 'Listar todas as transações de pagamento (apenas admin)',
  })
  @ApiResponse({
    status: 200,
    description: 'Lista de transações retornada com sucesso',
  })
  @ApiResponse({ status: 401, description: 'Não autenticado' })
  async getAllTransactions(
    @Query('limit') limitStr?: string,
    @Query('cursor') cursor?: string,
  ) {
    const limit = limitStr ? parseInt(limitStr, 10) : 50;
    const { items, lastEvaluatedKey } =
      await this.billingService.listTransactionsPaginated(limit, cursor);
    const mapped = items.map((tx) => {
      let amount = tx.amount;
      if (amount === undefined || amount === null) {
        if (tx.packageId === 'micro_saas' || tx.isMicroSaas) {
          amount = this.billingService.getMicroSaasPrice();
        } else if (tx.packageId) {
          const legacyPrices: Record<string, number> = {
            pack_trial: 9.90,
            pack_popular: 19.90,
            pack_elite: 29.90,
          };
          amount = legacyPrices[tx.packageId];
        }
      }
      return {
        ...tx,
        amount,
        isCoupon:
          tx.packageTitle === 'Micro SaaS Resume (Cupom Admin)' ||
          (tx.mpPaymentId ?? '').startsWith('coupon_'),
      };

    });
    // Sort transactions by createdAt descending
    const sorted = mapped.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return {
      items: sorted,
      cursor: lastEvaluatedKey
        ? Buffer.from(JSON.stringify(lastEvaluatedKey)).toString('base64')
        : null,
    };
  }

  @Delete(':paymentId')
  @ApiOperation({
    summary: 'Deletar transação de pagamento',
  })
  async deleteTransaction(@Param('paymentId') paymentId: string) {
    await this.billingService.deleteTransaction(paymentId);
    return { success: true };
  }
}
