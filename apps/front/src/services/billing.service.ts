import { api } from '../lib/api';
import type { AttributionSnapshot } from '../lib/attribution';
import { BillingHistoryResponse, CheckoutResponse, ResumeAnalysis } from '../types';

type PublicOrderStatusResponse = {
  status: string;
  downloadUrl?: string;
  docxUrl?: string;
  productStatus?: string;
  isMicroSaas?: boolean;
  paymentUrl?: string;
  analysis?: Pick<ResumeAnalysis, 'alignmentScore' | 'strengths' | 'attentionPoints' | 'improvements' | 'recommendations'>;
  offerCode?: string;
  amount?: number;
  currency?: string;
  includedArtifacts?: string[];
  reportUnlocked?: boolean;
  resumeId?: string;
  previewData?: Record<string, unknown>;
  publicEditToken?: string;
  jobDescription?: string;
  targetLanguage?: 'pt' | 'en' | 'es';
};

function buildCheckoutAttribution(
  attribution?: AttributionSnapshot,
): Omit<AttributionSnapshot, 'expiresAt'> | undefined {
  if (!attribution) return undefined;

  return {
    ...(attribution.firstTouch ? { firstTouch: attribution.firstTouch } : {}),
    ...(attribution.lastTouch ? { lastTouch: attribution.lastTouch } : {}),
    ...(attribution.landingPage ? { landingPage: attribution.landingPage } : {}),
    ...(attribution.referrer ? { referrer: attribution.referrer } : {}),
  };
}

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
    utmSource?: string,
    utmMedium?: string,
    utmCampaign?: string,
    couponCode?: string,
    billingRegion?: string,
    uiLanguage?: string,
    attribution?: AttributionSnapshot,
    offerId?: string,
    offerCode?: string,
    planId?: 'CURRICULUM_PRO' | 'APPLICATION_KIT' | 'INTERVIEW_KIT',
  ): Promise<CheckoutResponse> => {
    const checkoutAttribution = buildCheckoutAttribution(attribution);

    const { data } = await api.post<CheckoutResponse>('/billing/public-checkout', {
      email,
      resumeId,
      publicEditToken,
      returnUrl,
      utmSource,
      utmMedium,
      utmCampaign,
      ...(attribution?.lastTouch?.utm_content ? { utmContent: attribution.lastTouch.utm_content } : {}),
      ...(checkoutAttribution ? { attribution: checkoutAttribution } : {}),
      ...(attribution?.firstTouch ? { firstTouch: attribution.firstTouch } : {}),
      ...(attribution?.lastTouch ? { lastTouch: attribution.lastTouch } : {}),
      ...(attribution?.landingPage ? { landingPage: attribution.landingPage } : {}),
      ...(attribution?.referrer ? { referrer: attribution.referrer } : {}),
      ...(couponCode ? { couponCode } : {}),
      ...(billingRegion ? { billingRegion } : {}),
      ...(uiLanguage ? { uiLanguage } : {}),
      ...(offerId ? { offerId } : {}),
      ...(offerCode ? { offerCode } : {}),
      ...(planId ? { planId } : {}),
    });
    return data;
  },

  getPublicStatus: async (paymentId: string): Promise<{ 
    status: string; 
    downloadUrl?: string; 
    docxUrl?: string;
    productStatus?: string;
    isMicroSaas?: boolean;
    offerCode?: string;
    amount?: number;
    currency?: string;
	    includedArtifacts?: string[];
	    reportUnlocked?: boolean;
	  }> => {
    const { data } = await api.get(`/billing/public-status/${paymentId}`);
    return data;
  },

  getOrderStatus: async (orderId: string): Promise<PublicOrderStatusResponse> => {
    const { data } = await api.get(`/billing/public-order/${orderId}`);
    return data;
  },

  getOrderProgress: async (
    orderId: string,
    publicEditToken: string,
  ): Promise<{
    status: string;
    productStatus?: string;
  }> => {
    const { data } = await api.get<{
      status: string;
      productStatus?: string;
    }>(`/billing/public-order/${orderId}/progress`, {
      headers: {
        'x-resume-edit-token': publicEditToken,
      },
    });
    return data;
  },

  regenerateOrderFiles: async (orderId: string): Promise<PublicOrderStatusResponse> => {
    const { data } = await api.post(`/billing/public-order/${orderId}/regenerate-files`);
    return data;
  },

  getHistory: async (limit?: number, cursor?: string): Promise<BillingHistoryResponse> => {
    const params = { limit, cursor };
    const { data } = await api.get<BillingHistoryResponse>('/billing/history', { params });
    return data;
  },
};
