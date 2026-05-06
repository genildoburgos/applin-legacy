import logger from './logger';

type AnalyticsPayload = Record<string, unknown>;

export function trackEvent(event: string, payload: AnalyticsPayload = {}): void {
  const detail = {
    event,
    payload,
    timestamp: new Date().toISOString(),
  };

  logger.log(`[analytics] ${event}`, payload);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('applin:analytics', {
        detail,
      }),
    );
  }
}

