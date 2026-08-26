import fs from "node:fs";
import path from "node:path";
import { getSeoRedirects } from "@/lib/seo/redirects";

const read = (relativePath: string) => fs.readFileSync(path.resolve(__dirname, relativePath), "utf8");

describe("editorial route integrity", () => {
  it("uses editorial chrome and lazy-loads search", () => {
    const layout = read("(pt)/(editorial)/layout.tsx");
    const header = read("../components/editorial/EditorialHeader.tsx");
    expect(layout).toContain("EditorialHeader");
    expect(layout).toContain("EditorialFooter");
    expect(layout).not.toContain("RootHeader");
    expect(header).toMatch(/dynamic\(\(\) => import\("\.\/SearchOverlay"\), \{ ssr: false \}\)/);
    expect(header).toContain('import { Logo } from "@/components/brand/Logo"');
    expect(header).toContain('<Logo variant="applin" locale="pt"');
    expect(header).not.toMatch(/>\s*Applin\s*</);
  });

  it("does not duplicate global chrome in the blog layout", () => {
    const blogLayout = read("(pt)/(editorial)/blog/layout.tsx");
    expect(blogLayout).not.toMatch(/BlogHeader|components\/layout\/Footer/);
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
