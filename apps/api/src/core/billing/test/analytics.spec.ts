const loggerLogMock = jest.fn();

jest.mock('posthog-js', () => ({
  __esModule: true,
  default: {
    capture: jest.fn(),
    init: jest.fn(),
  },
}), { virtual: true });

jest.mock('../../../../../../services/src/lib/logger', () => ({
  __esModule: true,
  default: {
    log: loggerLogMock,
  },
}));

import { trackEvent } from '../../../../../../services/src/lib/analytics';

describe('front analytics trackEvent', () => {
  beforeEach(() => {
    loggerLogMock.mockClear();
  });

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
    const mockLocalStorage = {
      getItem: jest.fn().mockImplementation((key) => {
        if (key === 'applin_canvas_resume_state') {
          return JSON.stringify({
            email: 'test-user@applin.com.br',
            resumeId: 'resume-cached-123',
            savedAt: Date.now(),
          });
        }
        return null;
      }),
    };

    global.window = {
      location: {
        pathname: '/canvas/resultado',
        search: '?utm_source=google&utm_medium=cpc&utm_campaign=brand',
      },
      sessionStorage: {
        getItem: jest.fn().mockReturnValue('session-12345'),
      },
      localStorage: mockLocalStorage,
      dispatchEvent: jest.fn(),
      CustomEvent: class {},
    } as any;

    global.document = {
      referrer: 'https://google.com/',
    } as any;

    trackEvent('paywall_viewed', {
      customProp: 'custom',
    });

    expect(loggerLogMock).toHaveBeenCalledTimes(1);
    const payload = loggerLogMock.mock.calls[0][1] as Record<string, any>;

    expect(payload.event).toBe('paywall_viewed');
    expect(payload.sessionId).toBe('session-12345');
    expect(payload.pagePath).toBe('/canvas/resultado');
    expect(payload.email).toBe('test-user@applin.com.br');
    expect(payload.resumeId).toBe('resume-cached-123');
    expect(payload.utm_source).toBe('google');
    expect(payload.utm_medium).toBe('cpc');
    expect(payload.utm_campaign).toBe('brand');

    delete (global as any).window;
    delete (global as any).document;
  });
});
