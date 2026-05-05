import { api } from '../lib/api';
import { BillingHistoryResponse, CheckoutResponse } from '../types';

export const billingService = {
  createCheckout: async (
    packageId: string,
    returnUrl?: string,
  ): Promise<CheckoutResponse> => {
    const { data } = await api.post<CheckoutResponse>('/billing/checkout', {
      packageId,
      returnUrl,
    });
    return data;
  },

  getHistory: async (limit?: number, cursor?: string): Promise<BillingHistoryResponse> => {
    const params = { limit, cursor };
    const { data } = await api.get<BillingHistoryResponse>('/billing/history', { params });
    return data;
  },
};
