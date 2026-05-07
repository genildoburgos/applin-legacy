import logger from './logger';

type AnalyticsPayload = Record<string, unknown>;

function pickContextId(value: unknown): string | undefined {
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  return undefined;
}

export function trackEvent(event: string, payload: AnalyticsPayload = {}): void {
  const timestamp = new Date().toISOString();
  const normalizedPayload: AnalyticsPayload = {
    ...payload,
    event,
    timestamp,
  };

  const requestId = pickContextId(payload.requestId);
  const userId = pickContextId(payload.userId);
  const paymentId = pickContextId(payload.paymentId);
  const resumeId = pickContextId(payload.resumeId);

  if (requestId) {
    normalizedPayload.requestId = requestId;
  }
  if (userId) {
    normalizedPayload.userId = userId;
  }
  if (paymentId) {
    normalizedPayload.paymentId = paymentId;
  }
  if (resumeId) {
    normalizedPayload.resumeId = resumeId;
  }

  const detail = {
    event,
    payload: normalizedPayload,
    timestamp,
  };

  logger.log(`[analytics] ${event}`, normalizedPayload);

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('applin:analytics', {
        detail,
      }),
    );
  }
}

