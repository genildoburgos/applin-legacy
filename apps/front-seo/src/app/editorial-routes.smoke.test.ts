import fs from "node:fs";
import path from "node:path";

const read = (relativePath: string) => fs.readFileSync(path.resolve(__dirname, relativePath), "utf8");

describe("editorial route integrity", () => {
  it("uses editorial chrome and lazy-loads search", () => {
    const layout = read("(pt)/layout.tsx");
    const header = read("../components/editorial/EditorialHeader.tsx");
    expect(layout).toContain("EditorialHeader");
    expect(layout).toContain("EditorialFooter");
    expect(layout).not.toContain("RootHeader");
    expect(header).toMatch(/dynamic\(\(\) => import\("\.\/SearchOverlay"\), \{ ssr: false \}\)/);
  });

  it.each(["precos", "modelos", "curriculo-com-ia", "blog"])("preserves /%s", (route) => {
    expect(fs.existsSync(path.resolve(__dirname, `(pt)/${route}/page.tsx`))).toBe(true);
  });
});
