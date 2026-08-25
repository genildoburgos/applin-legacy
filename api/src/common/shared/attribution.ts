export interface AttributionTouch {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  referrer?: string;
  landingPage: string;
  initialUrl: string;
  capturedAt: string;
  trafficType: 'utm' | 'direct' | 'referral';
}

export interface AttributionSnapshot {
  firstTouch?: AttributionTouch;
  lastTouch?: AttributionTouch;
  landingPage?: string;
  referrer?: string;
  sessionId?: string;
}

const MAX_ATTRIBUTION_FIELD_LENGTH = 512;

function normalizeString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const normalized = value.trim();
  if (!normalized) return undefined;
  return normalized.slice(0, MAX_ATTRIBUTION_FIELD_LENGTH);
}

function normalizeTrafficType(value: unknown): AttributionTouch['trafficType'] | undefined {
  if (value === 'utm' || value === 'direct' || value === 'referral') {
    return value;
  }
  return undefined;
}

export function sanitizeAttributionTouch(value: unknown): AttributionTouch | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined;
  }

  const record = value as Record<string, unknown>;
  const landingPage = normalizeString(record.landingPage);
  const initialUrl = normalizeString(record.initialUrl);
  const capturedAt = normalizeString(record.capturedAt);
  const trafficType = normalizeTrafficType(record.trafficType);

  if (!landingPage || !initialUrl || !capturedAt || !trafficType) {
    return undefined;
  }

  return {
    ...(normalizeString(record.utm_source) ? { utm_source: normalizeString(record.utm_source) } : {}),
    ...(normalizeString(record.utm_medium) ? { utm_medium: normalizeString(record.utm_medium) } : {}),
    ...(normalizeString(record.utm_campaign) ? { utm_campaign: normalizeString(record.utm_campaign) } : {}),
    ...(normalizeString(record.utm_content) ? { utm_content: normalizeString(record.utm_content) } : {}),
    ...(normalizeString(record.utm_term) ? { utm_term: normalizeString(record.utm_term) } : {}),
    ...(normalizeString(record.referrer) ? { referrer: normalizeString(record.referrer) } : {}),
    landingPage,
    initialUrl,
    capturedAt,
    trafficType,
  };
}

export function sanitizeAttributionSnapshot(value: unknown): AttributionSnapshot | undefined {
  if (typeof value === 'string') {
    try {
      return sanitizeAttributionSnapshot(JSON.parse(value) as unknown);
    } catch {
      return undefined;
    }
  }

  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return undefined;
  }

  const record = value as Record<string, unknown>;
  const firstTouch = sanitizeAttributionTouch(record.firstTouch);
  const lastTouch = sanitizeAttributionTouch(record.lastTouch);
  const landingPage = normalizeString(record.landingPage) ?? firstTouch?.landingPage;
  const referrer = normalizeString(record.referrer) ?? firstTouch?.referrer;
  const sessionId = normalizeString(record.sessionId);

  if (!firstTouch && !lastTouch && !landingPage && !referrer && !sessionId) {
    return undefined;
  }

  return {
    ...(firstTouch ? { firstTouch } : {}),
    ...(lastTouch ? { lastTouch } : {}),
    ...(landingPage ? { landingPage } : {}),
    ...(referrer ? { referrer } : {}),
    ...(sessionId ? { sessionId } : {}),
  };
}
