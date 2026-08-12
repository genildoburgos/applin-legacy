import { renderHook, act } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCheckoutTracker, PENDING_ORDER_KEY } from './useCheckoutTracker';
import { billingService } from '@/services/billing.service';
import type { CheckoutResponse } from '@/types';

const mockPush = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
  }),
}));

vi.mock('@/services/billing.service', () => ({
  billingService: {
    createPublicCheckout: vi.fn(),
    getOrderProgress: vi.fn(),
  },
}));

vi.mock('@/lib/analytics', () => ({
  trackEvent: vi.fn(),
}));

vi.mock('@/hooks/useBillingRegion', () => ({
  useBillingRegion: () => 'BR',
}));

vi.mock('@/lib/attribution', () => ({
  getAttributionSnapshot: () => ({}),
  getLegacyUtmFields: () => ({ utmSource: null, utmMedium: null, utmCampaign: null }),
}));

describe('useCheckoutTracker', () => {
  let mockWindowOpen: ReturnType<typeof vi.spyOn>;
  let mockWindowClose: ReturnType<typeof vi.fn>;
  let mockLocationReplace: ReturnType<typeof vi.fn>;
  let mockWindowRef: { close: ReturnType<typeof vi.fn>; location: { replace: ReturnType<typeof vi.fn> }; opener: Record<string, unknown> | null };

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    localStorage.clear();
    vi.useFakeTimers();

    mockWindowClose = vi.fn();
    mockLocationReplace = vi.fn();
    mockWindowRef = {
      close: mockWindowClose,
      location: {
        replace: mockLocationReplace,
      },
      opener: {},
    };

    mockWindowOpen = vi.spyOn(window, 'open').mockImplementation(() => mockWindowRef);
  });

  it('starts in idle state', () => {
    vi.mocked(billingService.getOrderProgress).mockResolvedValue({ status: 'PENDING' });

    const { result } = renderHook(() =>
      useCheckoutTracker({
        email: 'test@example.com',
        resumeId: 'res_123',
        publicEditToken: 'token_123',
        language: 'pt',
        origin: 'canvas',
      })
    );

    expect(result.current.status).toBe('idle');
    expect(result.current.pendingOrderId).toBeNull();
  });

  it('coordinates a successful external checkout flow', async () => {
    const mockCheckoutData: CheckoutResponse = {
      orderId: 'ord_123',
      initPoint: 'https://mercadopago.com/checkout/123',
      preferenceId: '',
    };
    vi.mocked(billingService.createPublicCheckout).mockResolvedValue(mockCheckoutData);
    vi.mocked(billingService.getOrderProgress).mockResolvedValue({ status: 'PENDING' });

    const { result } = renderHook(() =>
      useCheckoutTracker({
        email: 'test@example.com',
        resumeId: 'res_123',
        publicEditToken: 'token_123',
        language: 'pt',
        origin: 'canvas',
      })
    );

    act(() => {
      void result.current.startCheckoutFlow('COMPLETE');
    });

    expect(result.current.status).toBe('creating');
    expect(mockWindowOpen).toHaveBeenCalledWith('about:blank', '_blank');
    expect(mockWindowRef.opener).toBeNull();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    expect(mockLocationReplace).toHaveBeenCalledWith('https://mercadopago.com/checkout/123');
    expect(result.current.status).toBe('waiting');
    expect(result.current.pendingOrderId).toBe('ord_123');
    expect(localStorage.getItem(PENDING_ORDER_KEY)).toBe('ord_123');

    // First synchronous poll happens immediately
    expect(billingService.getOrderProgress).toHaveBeenCalledWith('ord_123', 'token_123');
  });

  it('handles popup blocked correctly', async () => {
    mockWindowOpen.mockImplementation(() => null); // popup blocked
    vi.mocked(billingService.createPublicCheckout).mockResolvedValue({
      orderId: 'ord_123',
      initPoint: 'https://mercadopago.com/checkout/123',
      preferenceId: '',
    });
    vi.mocked(billingService.getOrderProgress).mockResolvedValue({ status: 'PENDING' });

    const { result } = renderHook(() =>
      useCheckoutTracker({
        email: 'test@example.com',
        resumeId: 'res_123',
        publicEditToken: 'token_123',
        language: 'pt',
        origin: 'canvas',
      })
    );

    act(() => {
      void result.current.startCheckoutFlow('COMPLETE');
    });

    expect(result.current.status).toBe('popup_blocked');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    expect(result.current.status).toBe('popup_blocked');
  });

  it('handles internal coupon redirects without maintaining the pop-up tab', async () => {
    vi.mocked(billingService.createPublicCheckout).mockResolvedValue({
      orderId: 'ord_free',
      initPoint: '/pedido/ord_free?status=success',
      preferenceId: '',
    });

    const { result } = renderHook(() =>
      useCheckoutTracker({
        email: 'test@example.com',
        resumeId: 'res_123',
        publicEditToken: 'token_123',
        language: 'pt',
        origin: 'canvas',
      })
    );

    act(() => {
      void result.current.startCheckoutFlow('COMPLETE');
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    expect(mockWindowClose).toHaveBeenCalled();
    expect(mockPush).toHaveBeenCalledWith('/pedido/ord_free?status=success');
    expect(result.current.status).toBe('idle');
  });

  it('transitions state and polling on payment approval and file completion', async () => {
    vi.mocked(billingService.createPublicCheckout).mockResolvedValue({
      orderId: 'ord_123',
      initPoint: 'https://mercadopago.com/checkout/123',
      preferenceId: '',
    });
    
    // Initial status check is PENDING
    vi.mocked(billingService.getOrderProgress)
      .mockResolvedValueOnce({ status: 'PENDING', productStatus: 'PENDING' })
      // Next is APPROVED_CREDITED but files are still GENERATING
      .mockResolvedValueOnce({ status: 'APPROVED_CREDITED', productStatus: 'GENERATING' })
      // Finally APPROVED_CREDITED and files are READY
      .mockResolvedValueOnce({ status: 'APPROVED_CREDITED', productStatus: 'READY' });

    const { result } = renderHook(() =>
      useCheckoutTracker({
        email: 'test@example.com',
        resumeId: 'res_123',
        publicEditToken: 'token_123',
        language: 'pt',
        origin: 'canvas',
      })
    );

    act(() => {
      void result.current.startCheckoutFlow('COMPLETE');
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0); // API responds & runs first synchronous poll (gets PENDING)
    });

    // The first synchronous poll returned PENDING, so status is waiting
    expect(result.current.status).toBe('waiting');

    // Tick 1: Advance by 4500ms (first backoff interval) -> runs the second mock call (gets APPROVED_CREDITED + GENERATING)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(4500);
    });
    expect(result.current.status).toBe('processing');

    // Tick 2: Advance by another 5000ms (adaptive polling) -> runs the third mock call (gets APPROVED_CREDITED + READY)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(result.current.status).toBe('completed');
    expect(localStorage.getItem(PENDING_ORDER_KEY)).toBeNull();
    expect(mockPush).toHaveBeenCalledWith('/pedido/ord_123');
  });

  it('handles expired and price_stale statuses by resetting state', async () => {
    vi.mocked(billingService.createPublicCheckout).mockResolvedValue({
      orderId: 'ord_123',
      initPoint: 'https://mercadopago.com/checkout/123',
      preferenceId: '',
    });
    
    // Initial check is PENDING, then becomes EXPIRED
    vi.mocked(billingService.getOrderProgress)
      .mockResolvedValueOnce({ status: 'PENDING' })
      .mockResolvedValueOnce({ status: 'EXPIRED' });

    const { result } = renderHook(() =>
      useCheckoutTracker({
        email: 'test@example.com',
        resumeId: 'res_123',
        publicEditToken: 'token_123',
        language: 'pt',
        origin: 'canvas',
      })
    );

    act(() => {
      void result.current.startCheckoutFlow('COMPLETE');
    });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0); // First check (gets PENDING)
    });

    expect(result.current.status).toBe('waiting');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(4500); // Second check (gets EXPIRED)
    });

    expect(result.current.status).toBe('expired');
    expect(localStorage.getItem(PENDING_ORDER_KEY)).toBeNull();
  });
});
