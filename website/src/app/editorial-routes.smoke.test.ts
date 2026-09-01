import fs from "node:fs";
import path from "node:path";
import { getSeoRedirects } from "@/lib/seo/redirects";

const read = (relativePath: string) => fs.readFileSync(path.resolve(__dirname, relativePath), "utf8");

describe("editorial route integrity", () => {
  it("uses the shared commercial chrome", () => {
    const layout = read("(pt)/(editorial)/layout.tsx");
    expect(layout).toContain('import Footer from "@/components/layout/Footer"');
    expect(layout).toContain('import RootHeader from "@/components/layout/RootHeader"');
    expect(layout).toContain('<RootHeader variant="blog" />');
    expect(layout).toContain("<Footer />");
    expect(layout).not.toContain("EditorialHeader");
    expect(layout).not.toContain("EditorialFooter");
  });

  it("does not duplicate global chrome in the blog layout", () => {
    const blogLayout = read("(pt)/(editorial)/blog/layout.tsx");
    expect(blogLayout).not.toMatch(/BlogHeader|components\/layout\/(RootHeader|Footer)/);
    expect(blogLayout).not.toMatch(/<main[\s>]/);
    expect(blogLayout).not.toMatch(/<header[\s>]|<footer[\s>]/);
    expect(blogLayout).toContain('<div className="blog-layout">');
  });

  it("preserves legacy commercial routes through redirects", () => {
    const redirectSources = new Set(getSeoRedirects().map((redirect) => redirect.source));
    expect([...redirectSources]).toEqual(
      expect.arrayContaining(["/precos", "/modelos", "/curriculo-com-ia"]),
    );
    expect(fs.existsSync(path.resolve(__dirname, "(pt)/(editorial)/blog/page.tsx"))).toBe(true);
  });
});
