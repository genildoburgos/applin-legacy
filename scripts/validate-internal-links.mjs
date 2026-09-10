import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.cwd();
const sourceExtensions = /\.(tsx|mdx|md)$/;

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const filePath = join(dir, entry.name);
    return entry.isDirectory() ? files(filePath) : [filePath];
  });
}

function normalizePath(value) {
  const withoutOrigin = value.replace(/^https:\/\/applin\.com\.br/i, "");
  const pathname = withoutOrigin.split(/[?#]/, 1)[0];
  if (!pathname.startsWith("/")) return null;
  return pathname.replace(/\/+$/, "") || "/";
}

function routeFromSegments(segments) {
  return `/${segments.filter((segment) => !/^\(.+\)$/.test(segment)).join("/")}`.replace(/\/$/, "") || "/";
}

function collectRoutes(dir, segments = []) {
  const routes = new Set();
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const filePath = join(dir, entry.name);
    if (entry.isDirectory()) {
      for (const route of collectRoutes(filePath, [...segments, entry.name])) routes.add(route);
    } else if (entry.name === "page.tsx") {
      const route = routeFromSegments(segments);
      if (!segments.some((segment) => /^\[/.test(segment))) routes.add(route);
    }
  }
  return routes;
}

function collectPublishedBlogSlugs() {
  const slugs = new Set();
  const contentRoot = join(root, "src", "content", "blog");
  for (const filePath of files(contentRoot).filter((file) => file.endsWith("manifest.ts"))) {
    const source = readFileSync(filePath, "utf8");
    for (const match of source.matchAll(/slug:\s*["']([^"']+)["'][\s\S]{0,100}?status:\s*["']published["']/g)) {
      slugs.add(match[1]);
    }
  }
  return slugs;
}

function collectPublishedBlogTopics() {
  const topics = new Set();
  const contentRoot = join(root, "src", "content", "blog");
  for (const filePath of files(contentRoot).filter((file) => file.endsWith("manifest.ts"))) {
    const source = readFileSync(filePath, "utf8");
    if (!/status:\s*["']published["']/.test(source)) continue;
    for (const match of source.matchAll(/tags:\s*\[([\s\S]*?)\]/g)) {
      for (const tag of match[1].matchAll(/["']([^"']+)["']/g)) {
        topics.add(tag[1].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
      }
    }
  }
  return topics;
}

function collectRedirects() {
  const redirects = new Set();
  for (const filePath of [join(root, "next.config.ts"), join(root, "src", "lib", "seo", "redirects.ts")]) {
    const source = readFileSync(filePath, "utf8");
    for (const match of source.matchAll(/source:\s*["']([^"']+)["']/g)) redirects.add(match[1]);
  }
  return redirects;
}

function isRedirect(pathname, redirects) {
  return [...redirects].some((source) => {
    const normalizedSource = normalizePath(source);
    if (!normalizedSource) return false;
    if (normalizedSource.includes("*") || normalizedSource.includes(":path")) {
      const prefix = normalizedSource.split(/\*|:path/)[0].replace(/\/$/, "");
      return pathname === prefix || pathname.startsWith(`${prefix}/`);
    }
    return pathname === normalizedSource;
  });
}

function isKnownRoute(pathname, routes, blogSlugs) {
  if (routes.has(pathname)) return true;
  return pathname.startsWith("/blog/") && blogSlugs.has(pathname.slice("/blog/".length));
}

const routes = collectRoutes(join(root, "src", "app"));
const redirects = collectRedirects();
const blogSlugs = collectPublishedBlogSlugs();
const blogTopics = collectPublishedBlogTopics();
const failures = [];
const hrefPattern = /href\s*=\s*(?:"([^"]+)"|'([^']+)'|\{\s*["']([^"']+)["']\s*\})/g;

for (const filePath of files(join(root, "src")).filter((file) => sourceExtensions.test(file))) {
  const source = readFileSync(filePath, "utf8");
  for (const match of source.matchAll(hrefPattern)) {
    const rawHref = match[1] ?? match[2] ?? match[3];
    if (rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) continue;
    if (/^(?:https?:)?\/\//i.test(rawHref) && !rawHref.startsWith("https://applin.com.br")) continue;

    const pathname = normalizePath(rawHref);
    if (!pathname) continue;
    const relativeFile = relative(root, filePath);
    if (isRedirect(pathname, redirects)) failures.push(`${relativeFile}: ${rawHref} (redirect)`);
    else if (!isKnownRoute(pathname, routes, blogSlugs)) failures.push(`${relativeFile}: ${rawHref} (rota inexistente)`);
  }
}

const navigationSource = readFileSync(join(root, "src", "content", "blog", "navigation.ts"), "utf8");
for (const match of navigationSource.matchAll(/href:\s*["']\/blog\/topicos\/([^"']+)["']/g)) {
  if (!blogTopics.has(match[1])) failures.push(`src/content/blog/navigation.ts: /blog/topicos/${match[1]} (tópico inexistente ou órfão)`);
}

if (failures.length) {
  throw new Error(`Links internos inválidos (${failures.length}):\n${failures.join("\n")}`);
}

console.log(`Links internos válidos: ${routes.size} rotas e ${blogSlugs.size} artigos publicados verificados.`);
