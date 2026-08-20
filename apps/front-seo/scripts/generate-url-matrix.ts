import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface MatrixRow { source: string; locale: string; articleId: string; destination: string; status: number; reason: string }
const root = join(process.cwd(), "src/content/blog");
const rows: MatrixRow[] = [];
for (const entry of readdirSync(root, { withFileTypes: true }).filter((item) => item.isDirectory())) {
  const source = readFileSync(join(root, entry.name, "manifest.ts"), "utf8");
  const articleId = source.match(/articleId:\s*"([^"]+)"/)?.[1] ?? entry.name;
  const ptBlock = source.match(/"pt-BR"\s*:\s*\{([\s\S]*?)(?=\n\s*},?\n\s*"(?:en-US|es-ES)"|\n\s*}\s*\))/)?.[1];
  const ptSlug = ptBlock?.match(/slug:\s*"([^"]+)"/)?.[1];
  const ptPublished = ptBlock?.includes('status: "published"') ?? false;
  for (const [locale, prefix] of [["en-US", "en"], ["es-ES", "es"]] as const) {
    const marker = new RegExp(`"${locale}"\\s*:`);
    if (!marker.test(source)) continue;
    const after = source.slice(source.search(marker));
    const slug = after.match(/slug:\s*"([^"]+)"/)?.[1];
    if (!slug) continue;
    rows.push({ source: `/${prefix}/blog/${slug}`, locale, articleId, destination: ptPublished && ptSlug ? `/blog/${ptSlug}` : "—", status: ptPublished ? 301 : 410, reason: ptPublished ? "Equivalente PT-BR publicado" : "Sem equivalente PT-BR publicado" });
  }
}
rows.push(
  { source: "/blog", locale: "pt-BR", articleId: "—", destination: "/", status: 301, reason: "Hub consolidado na home" },
  { source: "/precos", locale: "pt-BR", articleId: "—", destination: "https://app.applin.com.br", status: 301, reason: "Fluxo transacional" },
  { source: "/curriculo-com-ia", locale: "pt-BR", articleId: "—", destination: "/blog/curriculo-com-ia", status: 301, reason: "Conteúdo editorial" },
  { source: "/modelos", locale: "pt-BR", articleId: "—", destination: "/blog/curriculo-simples-pronto", status: 301, reason: "Conteúdo editorial" },
  { source: "/lp/*", locale: "pt-BR", articleId: "—", destination: "—", status: 410, reason: "Landing page removida" },
);
const header = "| URL original | Locale | articleId | URL destino | HTTP | Justificativa |\n|---|---|---|---|---:|---|\n";
mkdirSync(join(process.cwd(), "docs"), { recursive: true });
writeFileSync(join(process.cwd(), "docs/url-matrix.md"), header + rows.map((row) => `| ${row.source} | ${row.locale} | ${row.articleId} | ${row.destination} | ${row.status} | ${row.reason} |`).join("\n") + "\n");
console.log(`Matriz gerada com ${rows.length} URLs.`);
