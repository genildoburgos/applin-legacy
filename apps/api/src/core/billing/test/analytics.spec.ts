const loggerLogMock = jest.fn();

jest.mock('posthog-js', () => ({
  __esModule: true,
  default: {
    capture: jest.fn(),
    init: jest.fn(),
  },
}), { virtual: true });

jest.mock('../../../../../front/src/lib/logger', () => ({
  __esModule: true,
  default: {
    log: loggerLogMock,
  },
}));

import { trackEvent } from '../../../../../front/src/lib/analytics';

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
});
