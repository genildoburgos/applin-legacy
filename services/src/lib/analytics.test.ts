import { beforeEach, describe, expect, it, vi } from 'vitest';

const { loggerLogMock } = vi.hoisted(() => ({ loggerLogMock: vi.fn() }));

vi.mock('posthog-js', () => ({
  default: { capture: vi.fn(), init: vi.fn() },
}));

vi.mock('./logger', () => ({ default: { log: loggerLogMock } }));

import { trackEvent } from './analytics';

describe('front analytics trackEvent', () => {
  beforeEach(() => loggerLogMock.mockClear());

  it('normaliza payload minimo com timestamp e contexto', () => {
    trackEvent('polling_creditos_iniciado', {
      requestId: 'req-front-1',
      userId: 'user-front-1',
      paymentId: 'pay-front-1',
      resumeId: 'resume-front-1',
      customKey: 'custom-value',
    });

    expect(loggerLogMock).toHaveBeenCalledTimes(1);
    expect(loggerLogMock).toHaveBeenCalledWith(
      '[analytics] polling_creditos_iniciado',
      expect.objectContaining({
        event: 'polling_creditos_iniciado',
        requestId: 'req-front-1',
        userId: 'user-front-1',
        paymentId: 'pay-front-1',
        resumeId: 'resume-front-1',
        customKey: 'custom-value',
      }),
    );
    const payload = loggerLogMock.mock.calls[0][1] as Record<string, unknown>;
    expect(typeof payload.timestamp).toBe('string');
    expect(Number.isNaN(Date.parse(String(payload.timestamp)))).toBe(false);
  });

  it('enriquece o payload com dados de sessao, UTMs e attribution no browser', () => {
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn().mockReturnValue(JSON.stringify({
          email: 'test-user@applin.com.br',
          resumeId: 'resume-cached-123',
        })),
      }, configurable: true,
    });
    Object.defineProperty(window, 'sessionStorage', {
      value: { getItem: vi.fn().mockReturnValue('session-12345') }, configurable: true,
    });
    window.history.pushState({}, '', '/canvas/resultado?utm_source=google&utm_medium=cpc&utm_campaign=brand');
    Object.defineProperty(document, 'referrer', { value: 'https://google.com/', configurable: true });

    trackEvent('paywall_viewed', { customProp: 'custom' });

    expect(loggerLogMock).toHaveBeenCalledTimes(1);
    const payload = loggerLogMock.mock.calls[0][1] as Record<string, unknown>;
    expect(payload).toMatchObject({
      event: 'paywall_viewed',
      pagePath: '/canvas/resultado',
      email: 'test-user@applin.com.br',
      resumeId: 'resume-cached-123',
      utm_source: 'google',
      utm_medium: 'cpc',
      utm_campaign: 'brand',
    });
    expect(typeof payload.sessionId).toBe('string');
  });
});
