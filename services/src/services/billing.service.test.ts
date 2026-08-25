import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../lib/api';
import { billingService } from './billing.service';

vi.mock('../lib/api', () => ({
  api: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

describe('billingService.createPublicCheckout', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not send browser-only attribution expiration to checkout DTO', async () => {
    vi.mocked(api.post).mockResolvedValueOnce({
      data: {
        initPoint: 'https://mp.test/checkout',
        preferenceId: 'pref_1',
        orderId: 'ord_1',
      },
    });

    await billingService.createPublicCheckout({
      email: 'foo@bar.com',
      resumeId: 'resume-1',
      publicEditToken: 'token-1',
      returnUrl: '/canvas/resultado',
      utmSource: 'google',
      utmMedium: 'cpc',
      utmCampaign: 'brand',
      uiLanguage: 'pt',
      attribution: {
        landingPage: '/curriculo-com-ia',
        referrer: 'https://google.com',
        expiresAt: '2026-08-01T00:00:00.000Z',
        firstTouch: {
          landingPage: '/curriculo-com-ia',
          initialUrl: 'https://applin.com.br/curriculo-com-ia?utm_source=google',
          capturedAt: '2026-07-27T00:00:00.000Z',
          trafficType: 'utm',
          utm_source: 'google',
        },
      },
    });

    expect(api.post).toHaveBeenCalledWith(
      '/billing/public-checkout',
      expect.objectContaining({
        attribution: expect.not.objectContaining({
          expiresAt: expect.any(String),
        }),
      }),
    );
  });
});
