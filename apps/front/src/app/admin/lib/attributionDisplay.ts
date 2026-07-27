import type { AdminAttributionTouch } from "../types";

export interface AttributionDisplayRecord {
  utmSource?: string | null;
  firstTouch?: AdminAttributionTouch | null;
  lastTouch?: AdminAttributionTouch | null;
  referrer?: string | null;
}

function normalizeSourceLabel(value: string): string {
  const normalized = value.trim();
  if (!normalized) return normalized;
  if (normalized.length <= 3) return normalized.toUpperCase();
  return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function getHostname(value: string): string | undefined {
  try {
    return new URL(value).hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
}

export function classifyAttributionSource(record: AttributionDisplayRecord): string {
  const lastSource = record.lastTouch?.utm_source ?? record.utmSource;
  if (lastSource) return normalizeSourceLabel(lastSource);
  if (record.firstTouch?.utm_source) return normalizeSourceLabel(record.firstTouch.utm_source);

  const referrer = record.referrer ?? record.lastTouch?.referrer ?? record.firstTouch?.referrer;
  const hostname = referrer ? getHostname(referrer) : undefined;
  if (hostname) return hostname;

  if (record.lastTouch || record.firstTouch) return "Direto provável";
  return "Desconhecido / não capturado";
}

export function getProbableOriginText(record: AttributionDisplayRecord): string {
  const source = classifyAttributionSource(record);
  return source === "Desconhecido / não capturado" ? "Origem desconhecida" : `Origem provável: ${source}`;
}

export function formatTouchSummary(touch?: AdminAttributionTouch | null): string | null {
  if (!touch) return null;
  const parts = [
    touch.utm_source,
    touch.utm_medium,
    touch.utm_campaign,
    touch.utm_content,
  ].filter(Boolean);
  if (parts.length > 0) return parts.join(" / ");
  if (touch.trafficType === "direct" && !touch.referrer) return "Direto provável";
  return touch.referrer ?? touch.landingPage;
}
