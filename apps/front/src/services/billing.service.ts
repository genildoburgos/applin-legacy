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

  createPublicCheckout: async (
    email: string,
    resumeId: string,
    publicEditToken?: string,
    returnUrl?: string,
  ): Promise<CheckoutResponse> => {
    const { data } = await api.post<CheckoutResponse>('/billing/public-checkout', {
      email,
      resumeId,
      publicEditToken,
      returnUrl,
    });
    return data;
  },

  getPublicStatus: async (paymentId: string, publicEditToken?: string): Promise<{ 
    status: string; 
    downloadUrl?: string; 
    docxUrl?: string;
    productStatus?: string;
    isMicroSaas?: boolean;
  }> => {
    const headers: Record<string, string> = {};
    if (publicEditToken) {
      headers['x-resume-edit-token'] = publicEditToken;
    }
    const { data } = await api.get(`/billing/public-status/${paymentId}`, { headers });
    return data;
  },

  getOrderStatus: async (orderId: string, publicEditToken?: string): Promise<{ 
    status: string; 
    downloadUrl?: string; 
    docxUrl?: string;
    productStatus?: string;
    isMicroSaas?: boolean;
  }> => {
    const headers: Record<string, string> = {};
    if (publicEditToken) {
      headers['x-resume-edit-token'] = publicEditToken;
    }
    const { data } = await api.get(`/billing/public-order/${orderId}`, { headers });
    return data;
  },

  getHistory: async (limit?: number, cursor?: string): Promise<BillingHistoryResponse> => {
    const params = { limit, cursor };
    const { data } = await api.get<BillingHistoryResponse>('/billing/history', { params });
    return data;
  },
};
