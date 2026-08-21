import fs from "node:fs";
import path from "node:path";

describe("editorial CSS tokens", () => {
  // Feature: seo-media-portal-foundation, Property 7: CSS Variable Coexistence
  it("scopes tokens without colliding with root variables", () => {
    const css = fs.readFileSync(path.resolve(__dirname, "globals.css"), "utf8");
    const rootBlocks = [...css.matchAll(/:root\s*\{([\s\S]*?)\}/g)].map((match) => match[1]);
    const editorial = css.match(/\.editorial\s*\{([\s\S]*?)\}/)?.[1] ?? "";
    const names = (block: string) => [...block.matchAll(/(--[\w-]+)\s*:/g)].map((match) => match[1]);
    const rootNames = new Set(rootBlocks.flatMap(names));
    const editorialNames = names(editorial);
    expect(editorialNames).toEqual(expect.arrayContaining([
      "--editorial-bg",
      "--editorial-surface",
      "--editorial-header",
      "--editorial-text-on-header",
      "--editorial-cta-bg",
      "--editorial-cta-text",
      "--editorial-border",
      "--editorial-radius",
    ]));
    expect(editorialNames.every((name) => name.startsWith("--editorial-"))).toBe(true);
    expect(editorialNames.filter((name) => rootNames.has(name))).toEqual([]);
  });
});
