import fs from "node:fs";
import path from "node:path";

describe("editorial CSS tokens", () => {
  // Feature: seo-media-portal-foundation, Property 7: CSS Variable Coexistence
  it("scopes tokens without colliding with root variables", () => {
    const css = fs.readFileSync(path.resolve(__dirname, "globals.css"), "utf8");
    const root = css.match(/:root\s*\{([\s\S]*?)\}/)?.[1] ?? "";
    const editorial = css.match(/\.editorial\s*\{([\s\S]*?)\}/)?.[1] ?? "";
    const names = (block: string) => [...block.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]);
    const rootNames = new Set(names(root));
    expect(names(editorial)).toHaveLength(8);
    expect(names(editorial).filter((name) => rootNames.has(name))).toEqual([]);
  });
});
