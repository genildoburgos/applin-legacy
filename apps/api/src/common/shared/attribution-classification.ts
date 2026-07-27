import type { AttributionTouch } from './attribution';

export interface AttributionClassifiableRecord {
  utmSource?: string | null;
  firstTouch?: AttributionTouch | null;
  lastTouch?: AttributionTouch | null;
  referrer?: string | null;
  attribution?: {
    firstTouch?: AttributionTouch;
    lastTouch?: AttributionTouch;
    referrer?: string;
  } | null;
}

function normalizeSourceLabel(value: string): string {
  const normalized = value.trim();
  if (!normalized) return normalized;
  if (normalized.length <= 3) return normalized.toUpperCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function getHostname(value: string): string | undefined {
  try {
    return new URL(value).hostname.replace(/^www\./, '');
  } catch {
    return undefined;
  }
}

export function classifyAttributionSource(record: AttributionClassifiableRecord): string {
  const lastTouch = record.lastTouch ?? record.attribution?.lastTouch;
  const firstTouch = record.firstTouch ?? record.attribution?.firstTouch;
  const lastSource = lastTouch?.utm_source ?? record.utmSource;
  if (lastSource) return normalizeSourceLabel(lastSource);
  if (firstTouch?.utm_source) return normalizeSourceLabel(firstTouch.utm_source);

  const referrer = record.referrer ?? lastTouch?.referrer ?? firstTouch?.referrer ?? record.attribution?.referrer;
  const hostname = referrer ? getHostname(referrer) : undefined;
  if (hostname) return hostname;

  const hasCompleteNewCapture = Boolean(lastTouch ?? firstTouch);
  if (hasCompleteNewCapture) return 'Direto provável';

  return 'Desconhecido / não capturado';
}

export function hasIdentifiedAttribution(record: AttributionClassifiableRecord): boolean {
  return classifyAttributionSource(record) !== 'Desconhecido / não capturado';
}
