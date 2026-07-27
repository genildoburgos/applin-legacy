import { render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AttributionProvider } from "./AttributionProvider";
import {
  ATTRIBUTION_STORAGE_KEY,
  buildCanvasUrlWithAttribution,
  captureAttribution,
  type AttributionSnapshot,
} from "@/lib/attribution";

vi.mock("next/navigation", () => ({
  usePathname: () => window.location.pathname,
  useSearchParams: () => new URLSearchParams(window.location.search),
}));

function setCurrentUrl(path: string): void {
  window.history.pushState({}, "", path);
}

describe("AttributionProvider", () => {
  beforeEach(() => {
    localStorage.clear();
    setCurrentUrl("/");
  });

  it("captures full UTMs and preserves first touch while updating last touch", async () => {
    setCurrentUrl(
      "/curriculo-com-ia?utm_source=telegram&utm_medium=organic_social&utm_campaign=story_publico_geral&utm_content=texto_principal&utm_term=cv",
    );

    render(<AttributionProvider />);

    await waitFor(() => {
      const raw = localStorage.getItem(ATTRIBUTION_STORAGE_KEY);
      expect(raw).toContain("telegram");
    });

    setCurrentUrl("/lp/google?utm_source=google&utm_medium=cpc&utm_campaign=brand");
    captureAttribution();

    const snapshot = JSON.parse(localStorage.getItem(ATTRIBUTION_STORAGE_KEY) ?? "{}") as {
      firstTouch: { utm_source: string; utm_content?: string };
      lastTouch: { utm_source: string };
    };

    expect(snapshot.firstTouch.utm_source).toBe("telegram");
    expect(snapshot.firstTouch.utm_content).toBe("texto_principal");
    expect(snapshot.lastTouch.utm_source).toBe("google");
    expect(buildCanvasUrlWithAttribution()).toBe("/canvas?utm_source=google&utm_medium=cpc&utm_campaign=brand");
  });

  it("updates last touch on a later direct visit and stops propagating old UTMs", () => {
    setCurrentUrl("/lp/google?utm_source=google&utm_medium=cpc&utm_campaign=brand");
    captureAttribution();

    setCurrentUrl("/canvas");
    const snapshot = captureAttribution();

    expect(snapshot.firstTouch?.utm_source).toBe("google");
    expect(snapshot.lastTouch?.trafficType).toBe("direct");
    expect(snapshot.lastTouch?.utm_source).toBeUndefined();
    expect(buildCanvasUrlWithAttribution()).toBe("/canvas");
  });

  it("deletes expired attribution context and starts a new 30-day window", () => {
    const expiredSnapshot: AttributionSnapshot = {
      firstTouch: {
        utm_source: "instagram",
        landingPage: "/lp/instagram",
        initialUrl: "https://applin.com.br/lp/instagram?utm_source=instagram",
        capturedAt: "2020-01-01T00:00:00.000Z",
        trafficType: "utm",
      },
      lastTouch: {
        utm_source: "instagram",
        landingPage: "/lp/instagram",
        initialUrl: "https://applin.com.br/lp/instagram?utm_source=instagram",
        capturedAt: "2020-01-01T00:00:00.000Z",
        trafficType: "utm",
      },
      landingPage: "/lp/instagram",
      expiresAt: "2020-01-31T00:00:00.000Z",
    };
    localStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(expiredSnapshot));

    setCurrentUrl("/canvas");
    const snapshot = captureAttribution();

    expect(snapshot.firstTouch?.trafficType).toBe("direct");
    expect(snapshot.firstTouch?.utm_source).toBeUndefined();
    expect(snapshot.lastTouch?.trafficType).toBe("direct");
    expect(snapshot.expiresAt).toBeDefined();
    expect(buildCanvasUrlWithAttribution()).toBe("/canvas");
  });
});
