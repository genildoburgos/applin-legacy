import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const redirected = new Set(["/blog", "/precos", "/curriculo-com-ia", "/modelos", "/lp/template-gratis", "/lp/template-gratis-obrigado"]);
function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const filePath = join(dir, name);
    return statSync(filePath).isDirectory() ? files(filePath) : [filePath];
  });
}
const failures = [];
for (const file of files("src").filter((filePath) => /\.(tsx|mdx|md)$/.test(filePath))) {
  const source = readFileSync(file, "utf8");
  for (const match of source.matchAll(/href\s*=\s*[{"']([^}"']+)/g)) {
    const pathname = match[1].replace("https://applin.com.br", "").split(/[?#]/)[0].replace(/\/$/, "") || "/";
    if (redirected.has(pathname)) failures.push(`${file}: ${match[1]}`);
  }
}
if (failures.length) throw new Error(`Links internos apontam para redirects:\n${failures.join("\n")}`);
console.log("Links internos não apontam para redirects.");
