import { describe, it, expect } from "vitest";
import robots from "./robots";

describe("Robots.txt Rules (robots.ts)", () => {
  it("allows general crawling while disallowing private/API endpoints", () => {
    const config = robots();

    expect(config.sitemap).toBe("https://applin.com.br/sitemap.xml");
    expect(config.host).toBe("https://applin.com.br");

    const rules = Array.isArray(config.rules) ? config.rules[0] : config.rules;
    expect(rules.userAgent).toBe("*");
    expect(rules.allow).toBe("/");

    const disallowList = Array.isArray(rules.disallow)
      ? rules.disallow
      : [rules.disallow];

    expect(disallowList).toContain("/api/");
    expect(disallowList).toContain("/checkout/");
    expect(disallowList).toContain("/v1/");
  });
});
