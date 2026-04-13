import { api } from '../lib/api';
import { CheckoutResponse } from '../types';

export const billingService = {
  createCheckout: async (packageId: string): Promise<CheckoutResponse> => {
    const { data } = await api.post<CheckoutResponse>('/billing/checkout', { packageId });
    return data;
  }
};
