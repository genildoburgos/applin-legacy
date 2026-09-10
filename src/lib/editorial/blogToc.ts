import fs from "node:fs";
import path from "node:path";
import type { TocItem } from "@/components/blog/BlogTableOfContents";

function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "secao";
}

export function getBlogArticleToc(articleId: string): TocItem[] {
  const filePath = path.join(process.cwd(), "src", "content", "blog", articleId, "pt.tsx");
  if (!fs.existsSync(filePath)) return [];
  const source = fs.readFileSync(filePath, "utf8");
  const usedIds = new Set<string>();
  return [...source.matchAll(/<h([23])(?:\s[^>]*)?>([\s\S]*?)<\/h\1>/g)].map((match) => {
    const text = match[2].replace(/<[^>]+>/g, "").replace(/&[^;]+;/g, " ").trim();
    const baseId = slugify(text);
    let id = baseId;
    let suffix = 2;
    while (usedIds.has(id)) id = `${baseId}-${suffix++}`;
    usedIds.add(id);
    return { id, text, level: Number(match[1]) };
  });
}
