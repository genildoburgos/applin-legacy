import { BillingController } from '../billing.controller';
import { BillingService } from '../billing.service';

describe('BillingController', () => {
  const billingServiceMock = {
    createCheckoutPreference: jest.fn(),
    handleWebhookNotification: jest.fn(),
    getHistory: jest.fn(),
  };

  const controller = new BillingController(
    billingServiceMock as unknown as BillingService,
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns billing history for authenticated user', async () => {
    billingServiceMock.getHistory.mockResolvedValue({
      items: [
        {
          paymentId: 'pay-1',
          provider: 'mercado_pago',
          status: 'APPROVED_CREDITED',
          credits: 3,
          packageId: 'pack_popular',
          packageTitle: '3 Currículos Otimizados',
          createdAt: 10,
          updatedAt: 12,
        },
      ],
      nextCursor: null,
    });

    const result = await controller.history(
      { user: { id: 'user-1' } } as never,
      { limit: 20, cursor: undefined },
    );

    expect(billingServiceMock.getHistory).toHaveBeenCalledWith('user-1', {
      limit: 20,
      cursor: undefined,
    });
    expect(result.items).toHaveLength(1);
    expect(result.items[0].paymentId).toBe('pay-1');
  });
});
