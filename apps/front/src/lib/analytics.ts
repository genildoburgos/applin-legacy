import posthog from 'posthog-js';
import {
  getAnalyticsAttributionProperties,
  getAttributionSnapshot,
  getCurrentUtmParams,
  getSessionId,
} from './attribution';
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

function checkInternalTraffic(): boolean {
  if (typeof window === 'undefined') return true;
  const hn = window.location.hostname || '';
  const path = window.location.pathname || '';

  // Exact local checks to avoid false positives on domain names containing 'vercel'
  const isLocal = hn === 'localhost' || hn === '127.0.0.1' || hn.startsWith('192.168.');
  const isVercelPreview = hn.endsWith('.vercel.app');
  const isAdmin = path.startsWith('/admin');

  return isLocal || isVercelPreview || isAdmin;
}

// Track the last distinct_id we identified to avoid redundant identify() calls
let _lastIdentifiedId: string | null = null;

/**
 * Identify the user in PostHog. Call this once when you know the user's
 * email or userId (e.g. after cv_optimization_success or after login).
 * Safe to call multiple times — skips if the id hasn't changed.
 */
export function identifyUser(idOrEmail: string): void {
  if (typeof window === 'undefined') return;
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return;
  if (checkInternalTraffic()) return;

  const distinctId = idOrEmail.includes('@')
    ? `anon_${idOrEmail.trim().toLowerCase()}`
    : idOrEmail;

  if (_lastIdentifiedId === distinctId) return;
  _lastIdentifiedId = distinctId;

  try {
    posthog.identify(distinctId);
  } catch (err) {
    logger.log('[analytics] Falha ao identificar usuário no PostHog', err);
  }
}

export function trackEvent(event: string, payload: AnalyticsPayload = {}): void {
  const timestamp = new Date().toISOString();

  // Recover email and resumeId from localStorage if they aren't explicitly passed
  let email = payload.email;
  let resumeId = payload.resumeId;

  if (typeof window !== 'undefined') {
    try {
      const activeStateRaw = window.localStorage.getItem('applin_canvas_resume_state');
      if (activeStateRaw) {
        const parsed = JSON.parse(activeStateRaw);
        if (parsed.email && !email) email = parsed.email;
        if (parsed.resumeId && !resumeId) resumeId = parsed.resumeId;
      }
    } catch {
      // Ignore
    }

    if (!email) {
      try {
        const draftRaw = window.localStorage.getItem('applin-form-draft');
        if (draftRaw) {
          const parsed = JSON.parse(draftRaw);
          if (parsed.email) email = parsed.email;
        }
      } catch {
        // Ignore
      }
    }
  }

  const attributionProperties =
    typeof window !== 'undefined' ? getAnalyticsAttributionProperties() : {};
  const snapshot = typeof window !== 'undefined' ? getAttributionSnapshot() : {};
  const utms = typeof window !== 'undefined' ? getCurrentUtmParams() : {};

  const firstTouchSource =
    snapshot.firstTouch?.utm_source || snapshot.firstTouch?.trafficType || 'direct';
  const lastTouchSource =
    snapshot.lastTouch?.utm_source ||
    snapshot.lastTouch?.trafficType ||
    firstTouchSource;

  const isInternal = checkInternalTraffic();

  const normalizedPayload: AnalyticsPayload = {
    sessionId: typeof window !== 'undefined' ? getSessionId() : '',
    pagePath: typeof window !== 'undefined' ? window.location.pathname : '',
    environment: process.env.NODE_ENV || 'development',
    firstTouchSource,
    lastTouchSource,
    isInternalTraffic: isInternal,
    ...utms,
    ...attributionProperties,
    ...payload,
    ...(email ? { email } : {}),
    ...(resumeId ? { resumeId } : {}),
    event,
    timestamp,
  };

  const requestId = pickContextId(payload.requestId);
  const userId = pickContextId(payload.userId);
  const paymentId = pickContextId(payload.paymentId);
  const pickedResumeId = pickContextId(payload.resumeId) ?? pickContextId(resumeId);

  if (requestId) {
    normalizedPayload.requestId = requestId;
  }
  if (userId) {
    normalizedPayload.userId = userId;
  }
  if (paymentId) {
    normalizedPayload.paymentId = paymentId;
  }
  if (pickedResumeId) {
    normalizedPayload.resumeId = pickedResumeId;
  }

  const detail = {
    event,
    payload: normalizedPayload,
    timestamp,
  };

  logger.log(`[analytics] ${event}`, normalizedPayload);

  if (typeof window !== 'undefined') {
    // PostHog tracking
    if (!isInternal) {
      try {
        if (process.env.NEXT_PUBLIC_POSTHOG_KEY) {
          // Identify on the first event that carries an email or userId.
          // identifyUser() is idempotent — it skips if the id hasn't changed.
          if (userId) {
            identifyUser(String(userId));
          } else if (email) {
            identifyUser(String(email));
          }
          posthog.capture(event, normalizedPayload);
        }
      } catch (err) {
        logger.log(`[analytics] Falha ao enviar para o PostHog`, err);
      }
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
