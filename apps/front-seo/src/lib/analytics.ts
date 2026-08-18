type AnalyticsPayload = Record<string, unknown>;

export function identifyUser(_idOrEmail: string): void {}

export function trackEvent(event: string, payload: AnalyticsPayload = {}): void {
  if (typeof window === "undefined") return;
  const ga = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
  ga?.("event", event, payload);
}
