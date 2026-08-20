import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const redirected = new Set(["/blog", "/precos", "/curriculo-com-ia", "/modelos", "/lp/template-gratis", "/lp/template-gratis-obrigado"]);
function files(dir: string): string[] { return readdirSync(dir).flatMap((name) => { const path = join(dir, name); return statSync(path).isDirectory() ? files(path) : [path]; }); }
const failures: string[] = [];
for (const file of files("src").filter((path) => /\.(tsx|mdx|md)$/.test(path))) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/href\s*=\s*[{"']([^}"']+)/g)) {
    const pathname = match[1].replace("https://applin.com.br", "").split(/[?#]/)[0].replace(/\/$/, "") || "/";
    if (redirected.has(pathname)) failures.push(`${file}: ${match[1]}`);
  }
}
if (failures.length) throw new Error(`Links internos apontam para redirects:\n${failures.join("\n")}`);
console.log("Links internos não apontam para redirects.");
