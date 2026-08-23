'use client';

export type UtmParamKey =
  | 'utm_source'
  | 'utm_medium'
  | 'utm_campaign'
  | 'utm_content'
  | 'utm_term';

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
  expiresAt?: string;
  sessionId?: string;
}

export interface LegacyUtmFields {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
}

const STORAGE_KEY = 'applin_attribution_context_v1';
const ATTRIBUTION_WINDOW_MS = 30 * 24 * 60 * 60 * 1000;
const UTM_KEYS: UtmParamKey[] = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
];
const MAX_FIELD_LENGTH = 512;

let isInitialLandingProcessed = false;

export function resetAttributionSession(): void {
  isInitialLandingProcessed = false;
}

let cachedSessionId: string | null = null;
export function getSessionId(): string {
  if (cachedSessionId) return cachedSessionId;
  if (typeof window === 'undefined') return '';
  try {
    let sid = window.sessionStorage.getItem('applin_session_id');
    if (!sid) {
      sid = typeof crypto !== 'undefined' && crypto.randomUUID 
        ? crypto.randomUUID() 
        : Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      window.sessionStorage.setItem('applin_session_id', sid);
    }
    cachedSessionId = sid;
    return sid;
  } catch {
    return '';
  }
}

function isInternalReferrer(referrer: string | null | undefined): boolean {
  if (!referrer) return false;
  try {
    const url = new URL(referrer);
    return url.hostname === window.location.hostname;
  } catch {
    return (
      referrer.startsWith('/') ||
      (typeof window !== 'undefined' && referrer.startsWith(window.location.origin))
    );
  }
}

function canUseBrowserStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function normalizeValue(value: string | null | undefined): string | undefined {
  const normalized = value?.trim();
  if (!normalized) return undefined;
  return normalized.slice(0, MAX_FIELD_LENGTH);
}

function isAttributionTouch(value: unknown): value is AttributionTouch {
  if (typeof value !== 'object' || value === null) return false;
  const record = value as Partial<AttributionTouch>;
  return (
    typeof record.landingPage === 'string' &&
    typeof record.initialUrl === 'string' &&
    typeof record.capturedAt === 'string' &&
    ['utm', 'direct', 'referral'].includes(record.trafficType ?? '')
  );
}

function sanitizeTouch(value: unknown): AttributionTouch | undefined {
  if (!isAttributionTouch(value)) return undefined;

  return {
    ...(normalizeValue(value.utm_source) ? { utm_source: normalizeValue(value.utm_source) } : {}),
    ...(normalizeValue(value.utm_medium) ? { utm_medium: normalizeValue(value.utm_medium) } : {}),
    ...(normalizeValue(value.utm_campaign) ? { utm_campaign: normalizeValue(value.utm_campaign) } : {}),
    ...(normalizeValue(value.utm_content) ? { utm_content: normalizeValue(value.utm_content) } : {}),
    ...(normalizeValue(value.utm_term) ? { utm_term: normalizeValue(value.utm_term) } : {}),
    ...(normalizeValue(value.referrer) ? { referrer: normalizeValue(value.referrer) } : {}),
    landingPage: normalizeValue(value.landingPage) ?? '/',
    initialUrl: normalizeValue(value.initialUrl) ?? '/',
    capturedAt: normalizeValue(value.capturedAt) ?? new Date().toISOString(),
    trafficType: value.trafficType,
  };
}

function getTouchTimestamp(touch: AttributionTouch | undefined): number | undefined {
  if (!touch) return undefined;
  const timestamp = Date.parse(touch.capturedAt);
  return Number.isFinite(timestamp) ? timestamp : undefined;
}

function buildExpiresAt(firstTouch: AttributionTouch, now = Date.now()): string {
  const firstTouchTimestamp = getTouchTimestamp(firstTouch) ?? now;
  return new Date(firstTouchTimestamp + ATTRIBUTION_WINDOW_MS).toISOString();
}

function isExpiredSnapshot(snapshot: AttributionSnapshot, now = Date.now()): boolean {
  const expiresAt = normalizeValue(snapshot.expiresAt);
  if (expiresAt) {
    const expiresAtTimestamp = Date.parse(expiresAt);
    return Number.isFinite(expiresAtTimestamp) && expiresAtTimestamp <= now;
  }

  const windowStart = getTouchTimestamp(snapshot.firstTouch ?? snapshot.lastTouch);
  return typeof windowStart === 'number' && windowStart + ATTRIBUTION_WINDOW_MS <= now;
}

function readStoredSnapshot(): AttributionSnapshot {
  if (!canUseBrowserStorage()) return {};

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const snapshot: AttributionSnapshot = {
      firstTouch: sanitizeTouch(parsed.firstTouch),
      lastTouch: sanitizeTouch(parsed.lastTouch),
      landingPage: normalizeValue(parsed.landingPage as string | undefined),
      referrer: normalizeValue(parsed.referrer as string | undefined),
      expiresAt: normalizeValue(parsed.expiresAt as string | undefined),
      sessionId: normalizeValue(parsed.sessionId as string | undefined),
    };
    if (isExpiredSnapshot(snapshot)) {
      window.localStorage.removeItem(STORAGE_KEY);
      return {};
    }
    return snapshot;
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return {};
  }
}

function writeStoredSnapshot(snapshot: AttributionSnapshot): void {
  if (!canUseBrowserStorage()) return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Attribution must never block product usage.
  }
}

export function getUtmParamsFromUrl(search = ''): Partial<Record<UtmParamKey, string>> {
  if (!search && typeof window !== 'undefined') {
    search = window.location.search;
  }

  const params = new URLSearchParams(search);
  return UTM_KEYS.reduce<Partial<Record<UtmParamKey, string>>>((acc, key) => {
    const value = normalizeValue(params.get(key));
    if (value) acc[key] = value;
    return acc;
  }, {});
}

export function hasValidUtmParams(params: Partial<Record<UtmParamKey, string>>): boolean {
  return UTM_KEYS.some((key) => Boolean(params[key]));
}

function buildCurrentTouch(): AttributionTouch | undefined {
  if (typeof window === 'undefined') return undefined;

  const utms = getUtmParamsFromUrl(window.location.search);
  const referrer = normalizeValue(document.referrer);
  const hasUtms = hasValidUtmParams(utms);
  const isInternalRef = isInternalReferrer(referrer);

  return {
    ...utms,
    ...(referrer ? { referrer } : {}),
    landingPage: window.location.pathname || '/',
    initialUrl: window.location.href,
    capturedAt: new Date().toISOString(),
    trafficType: hasUtms ? 'utm' : referrer && !isInternalRef ? 'referral' : 'direct',
  };
}

export function captureAttribution(): AttributionSnapshot {
  if (typeof window === 'undefined') return {};

  const currentTouch = buildCurrentTouch();
  const stored = readStoredSnapshot();
  if (!currentTouch) return stored;

  const utms = getUtmParamsFromUrl(window.location.search);
  const hasUtms = hasValidUtmParams(utms);
  const referrer = normalizeValue(document.referrer);

  const isInternal = !hasUtms && (isInternalReferrer(referrer) || isInitialLandingProcessed);

  isInitialLandingProcessed = true;

  const sessionId = getSessionId();

  if (!stored.firstTouch) {
    const nextSnapshot: AttributionSnapshot = {
      firstTouch: currentTouch,
      lastTouch: currentTouch,
      landingPage: currentTouch.landingPage,
      referrer: currentTouch.referrer,
      sessionId,
    };
    nextSnapshot.expiresAt = buildExpiresAt(currentTouch);
    writeStoredSnapshot(nextSnapshot);
    return nextSnapshot;
  }

  if (isInternal) {
    if (!stored.sessionId && sessionId) {
      stored.sessionId = sessionId;
      writeStoredSnapshot(stored);
    }
    return stored;
  }

  const firstTouch = stored.firstTouch;
  const nextSnapshot: AttributionSnapshot = {
    firstTouch,
    lastTouch: currentTouch,
    landingPage: firstTouch.landingPage,
    referrer: firstTouch.referrer ?? currentTouch.referrer,
    sessionId: stored.sessionId ?? sessionId,
  };
  nextSnapshot.expiresAt = buildExpiresAt(firstTouch);

  writeStoredSnapshot(nextSnapshot);
  return nextSnapshot;
}

export function getAttributionSnapshot(): AttributionSnapshot {
  return readStoredSnapshot();
}

export function getCurrentUtmParams(): Partial<Record<UtmParamKey, string>> {
  const current = getUtmParamsFromUrl();
  if (hasValidUtmParams(current)) return current;

  const stored = readStoredSnapshot();
  const touch = stored.lastTouch ?? stored.firstTouch;
  if (!touch) return {};
  return UTM_KEYS.reduce<Partial<Record<UtmParamKey, string>>>((acc, key) => {
    const value = touch[key];
    if (value) acc[key] = value;
    return acc;
  }, {});
}

export function buildCanvasUrlWithAttribution(
  overrides?: Partial<Record<UtmParamKey, string>>,
): string {
  const merged = {
    ...getCurrentUtmParams(),
    ...overrides,
  };
  const params = new URLSearchParams();
  for (const key of UTM_KEYS) {
    const value = normalizeValue(merged[key]);
    if (value) params.set(key, value);
  }
  const query = params.toString();
  return query ? `/servicos?${query}` : '/servicos';
}

export function getLegacyUtmFields(snapshot = getAttributionSnapshot()): LegacyUtmFields {
  const touch = snapshot.lastTouch ?? snapshot.firstTouch;
  return {
    ...(touch?.utm_source ? { utmSource: touch.utm_source } : {}),
    ...(touch?.utm_medium ? { utmMedium: touch.utm_medium } : {}),
    ...(touch?.utm_campaign ? { utmCampaign: touch.utm_campaign } : {}),
    ...(touch?.utm_content ? { utmContent: touch.utm_content } : {}),
    ...(touch?.utm_term ? { utmTerm: touch.utm_term } : {}),
  };
}

export function getAnalyticsAttributionProperties(
  snapshot = getAttributionSnapshot(),
): Record<string, string> {
  const properties: Record<string, string> = {};
  const first = snapshot.firstTouch;
  const last = snapshot.lastTouch ?? first;

  if (first?.utm_source) properties.firstTouchSource = first.utm_source;
  if (first?.utm_medium) properties.firstTouchMedium = first.utm_medium;
  if (first?.utm_campaign) properties.firstTouchCampaign = first.utm_campaign;
  if (first?.utm_content) properties.firstTouchContent = first.utm_content;
  if (first?.utm_term) properties.firstTouchTerm = first.utm_term;
  if (first?.trafficType) properties.firstTouchTrafficType = first.trafficType;
  if (last?.utm_source) properties.lastTouchSource = last.utm_source;
  if (last?.utm_medium) properties.lastTouchMedium = last.utm_medium;
  if (last?.utm_campaign) properties.lastTouchCampaign = last.utm_campaign;
  if (last?.utm_content) properties.lastTouchContent = last.utm_content;
  if (last?.utm_term) properties.lastTouchTerm = last.utm_term;
  if (last?.trafficType) properties.lastTouchTrafficType = last.trafficType;
  if (snapshot.landingPage) properties.landingPage = snapshot.landingPage;
  if (snapshot.referrer) properties.referrer = snapshot.referrer;

  return properties;
}

export { ATTRIBUTION_WINDOW_MS, STORAGE_KEY as ATTRIBUTION_STORAGE_KEY, UTM_KEYS };
