import posthog from 'posthog-js';
import { getAnalyticsAttributionProperties } from './attribution';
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
  const attributionPayload =
    typeof window !== 'undefined' ? getAnalyticsAttributionProperties() : {};
  const normalizedPayload: AnalyticsPayload = {
    ...attributionPayload,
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
    // PostHog tracking
    try {
      if (process.env.NEXT_PUBLIC_POSTHOG_KEY) {
        posthog.capture(event, normalizedPayload);
      }
    } catch (err) {
      logger.log(`[analytics] Falha ao enviar para o PostHog`, err);
    }

    // Google Analytics 4 tracking
    try {
      const globalWindow = window as unknown as { gtag?: (...args: unknown[]) => void };
      const gtag = globalWindow.gtag;
      if (typeof gtag === 'function') {
        gtag('event', event, normalizedPayload);
      }
    } catch (err) {
      logger.log(`[analytics] Falha ao enviar para o GA4`, err);
    }

    window.dispatchEvent(
      new CustomEvent('applin:analytics', {
        detail,
      }),
    );
  }
}
