import { describe, expect, it } from "vitest";
import { classifyAttributionSource, getProbableOriginText } from "./attributionDisplay";

const baseTouch = {
  landingPage: "/curriculo-com-ia",
  initialUrl: "https://applin.com.br/curriculo-com-ia",
  capturedAt: "2026-07-27T12:00:00.000Z",
} as const;

describe("admin attribution display", () => {
  it("prioritizes last touch UTM source", () => {
    expect(
      classifyAttributionSource({
        utmSource: "google",
        firstTouch: { ...baseTouch, trafficType: "utm", utm_source: "telegram" },
        lastTouch: { ...baseTouch, trafficType: "utm", utm_source: "facebook" },
      }),
    ).toBe("Facebook");
  });

  it("uses referrer hostname when UTM is absent", () => {
    expect(
      classifyAttributionSource({
        firstTouch: {
          ...baseTouch,
          trafficType: "referral",
          referrer: "https://t.me/applin",
        },
      }),
    ).toBe("t.me");
  });

  it("distinguishes direct capture from legacy missing attribution", () => {
    expect(
      classifyAttributionSource({
        firstTouch: { ...baseTouch, trafficType: "direct" },
      }),
    ).toBe("Direto provável");
    expect(classifyAttributionSource({})).toBe("Desconhecido / não capturado");
    expect(getProbableOriginText({})).toBe("Origem desconhecida");
  });
});
