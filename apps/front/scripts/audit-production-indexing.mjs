#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const DEFAULT_SITEMAP_URL = "https://applin.com.br/sitemap.xml";
const MAX_REDIRECTS = 10;
const CONCURRENCY = 5;
const REQUEST_TIMEOUT_MS = 15_000;
const sitemapUrl = process.argv[2] ?? DEFAULT_SITEMAP_URL;
const reportPath = path.join(process.cwd(), "reports", "indexing-audit-production.md");

function decodeXml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'");
}

function extractSitemapEntries(xml) {
  return [...xml.matchAll(/<url>\s*([\s\S]*?)\s*<\/url>/g)].map((match) => {
    const block = match[1];
    const loc = decodeXml(/<loc>\s*([^<\s]+)\s*<\/loc>/i.exec(block)?.[1] ?? "");
    const alternates = [...block.matchAll(/<xhtml:link\b[^>]*>/gi)].map((linkMatch) => {
      const tag = linkMatch[0];
      return {
        hreflang: getAttribute(tag, "hreflang"),
        href: decodeXml(getAttribute(tag, "href")),
      };
    }).filter((alternate) => alternate.hreflang && alternate.href);

    return { loc, alternates };
  }).filter((entry) => entry.loc);
}

function getAttribute(tag, name) {
  return new RegExp(`\\b${name}=["']([^"']+)["']`, "i").exec(tag)?.[1] ?? "";
}

function getHeader(headers, name) {
  return headers.get(name) ?? headers.get(name.toLowerCase()) ?? "";
}

function normalizeUrl(value) {
  try {
    const url = new URL(value);
    url.hash = "";
    if ((url.protocol === "https:" && url.port === "443") || (url.protocol === "http:" && url.port === "80")) {
      url.port = "";
    }
    if (url.pathname !== "/") {
      url.pathname = url.pathname.replace(/\/+$/, "");
    }
    return url.toString();
  } catch {
    return value;
  }
}

function resolveRedirectLocation(currentUrl, location) {
  try {
    return new URL(location, currentUrl).toString();
  } catch {
    return location;
  }
}

async function fetchWithoutRedirects(url) {
  return fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    headers: {
      "user-agent": "ApplinIndexingAudit/1.0 (+https://applin.com.br)",
      accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },
  });
}

async function inspectUrl(entry) {
  const redirects = [];
  const seen = new Set([normalizeUrl(entry.loc)]);
  let currentUrl = entry.loc;
  let response;
  let loop = false;

  for (let index = 0; index <= MAX_REDIRECTS; index += 1) {
    response = await fetchWithoutRedirects(currentUrl);
    const location = getHeader(response.headers, "location");

    if (response.status < 300 || response.status >= 400 || !location) {
      break;
    }

    const nextUrl = resolveRedirectLocation(currentUrl, location);
    redirects.push({ from: currentUrl, status: response.status, to: nextUrl });
    const normalizedNextUrl = normalizeUrl(nextUrl);

    if (seen.has(normalizedNextUrl)) {
      loop = true;
      currentUrl = nextUrl;
      break;
    }

    seen.add(normalizedNextUrl);
    currentUrl = nextUrl;
  }

  if (!response) {
    throw new Error(`No response for ${entry.loc}`);
  }

  const contentType = getHeader(response.headers, "content-type");
  const xRobotsTag = getHeader(response.headers, "x-robots-tag");
  const html = contentType.includes("text/html") ? await response.text() : "";
  const canonical = extractCanonical(html, currentUrl);
  const robotsMeta = extractRobotsMeta(html);
  const htmlLang = getAttribute(/<html\b[^>]*>/i.exec(html)?.[0] ?? "", "lang");
  const title = cleanText(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "");
  const hreflang = extractHreflang(html, currentUrl);
  const finalUrl = currentUrl;
  const expectedLang = expectedHtmlLangForUrl(finalUrl);
  const issues = buildIssues({
    requestedUrl: entry.loc,
    status: response.status,
    redirects,
    redirectLoop: loop,
    finalUrl,
    canonical,
    robotsMeta,
    xRobotsTag,
    htmlLang,
    expectedLang,
    title,
    hreflang,
    expectedHreflang: entry.alternates,
  });

  return {
    requestedUrl: entry.loc,
    status: response.status,
    redirects,
    redirectLoop: loop,
    finalUrl,
    canonical,
    robotsMeta,
    xRobotsTag,
    htmlLang,
    expectedLang,
    title,
    hreflang,
    expectedHreflang: entry.alternates,
    issues,
  };
}

async function inspectUrlForReport(entry) {
  try {
    return await inspectUrl(entry);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      requestedUrl: entry.loc,
      status: 0,
      redirects: [],
      redirectLoop: false,
      finalUrl: entry.loc,
      canonical: "",
      robotsMeta: "",
      xRobotsTag: "",
      htmlLang: "",
      expectedLang: expectedHtmlLangForUrl(entry.loc),
      title: "",
      hreflang: [],
      expectedHreflang: entry.alternates,
      issues: [`fetch_error:${message.replace(/\s+/g, "_")}`],
    };
  }
}

function extractCanonical(html, finalUrl) {
  const tags = html.match(/<link\b[^>]*>/gi) ?? [];
  const canonicalTag = tags.find((tag) => getAttribute(tag, "rel").toLowerCase() === "canonical");
  const href = canonicalTag ? getAttribute(canonicalTag, "href") : "";
  return href ? new URL(href, finalUrl).toString() : "";
}

function extractRobotsMeta(html) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  const robotsTag = tags.find((tag) => getAttribute(tag, "name").toLowerCase() === "robots");
  return robotsTag ? getAttribute(robotsTag, "content") : "";
}

function extractHreflang(html, finalUrl) {
  const tags = html.match(/<link\b[^>]*>/gi) ?? [];
  return tags
    .filter((tag) => getAttribute(tag, "rel").toLowerCase() === "alternate" && getAttribute(tag, "hreflang"))
    .map((tag) => ({
      hreflang: getAttribute(tag, "hreflang"),
      href: new URL(getAttribute(tag, "href"), finalUrl).toString(),
    }));
}

function cleanText(value) {
  return value.replace(/\s+/g, " ").trim();
}

function expectedHtmlLangForUrl(url) {
  const pathname = new URL(url).pathname;
  if (pathname === "/en" || pathname.startsWith("/en/")) return "en-US";
  if (pathname === "/es" || pathname.startsWith("/es/")) return "es-ES";
  return "pt-BR";
}

function hasNoindex(robotsMeta, xRobotsTag) {
  return `${robotsMeta},${xRobotsTag}`.toLowerCase().includes("noindex");
}

function buildIssues(data) {
  const issues = [];
  const normalizedFinal = normalizeUrl(data.finalUrl);
  const normalizedCanonical = data.canonical ? normalizeUrl(data.canonical) : "";

  if (data.status !== 200) issues.push("non_200_status");
  if (data.redirectLoop) issues.push("redirect_loop");
  if (data.redirects.length > 0) issues.push("sitemap_url_redirects");
  if (!data.canonical) issues.push("missing_canonical");
  if (data.canonical && normalizedCanonical !== normalizedFinal) issues.push("canonical_differs_from_final_url");
  if (hasNoindex(data.robotsMeta, data.xRobotsTag)) issues.push("indexable_sitemap_url_has_noindex");
  if (!data.title) issues.push("missing_title");
  if (!data.htmlLang) issues.push("missing_html_lang");
  if (data.htmlLang && data.htmlLang !== data.expectedLang) issues.push("html_lang_incompatible_with_route");
  issues.push(...buildHreflangIssues(data.hreflang, data.expectedHreflang));

  return issues;
}

function buildHreflangIssues(actual, expected) {
  if (expected.length === 0) return [];

  const issues = [];
  const actualMap = new Map(actual.map((item) => [item.hreflang, normalizeUrl(item.href)]));

  expected.forEach((item) => {
    const actualHref = actualMap.get(item.hreflang);
    const expectedHref = normalizeUrl(item.href);
    if (!actualHref) {
      issues.push(`missing_hreflang:${item.hreflang}`);
    } else if (actualHref !== expectedHref) {
      issues.push(`incorrect_hreflang:${item.hreflang}`);
    }
  });

  return issues;
}

function formatRedirects(redirects) {
  if (redirects.length === 0) return "-";
  return redirects.map((redirect) => `${redirect.status}: ${redirect.from} -> ${redirect.to}`).join("<br>");
}

function formatHreflang(hreflang) {
  if (hreflang.length === 0) return "-";
  return hreflang.map((item) => `${item.hreflang}: ${item.href}`).join("<br>");
}

function markdownTable(rows) {
  return [
    "| URL | Status | Final | Canonical | Robots | X-Robots-Tag | Lang | Expected Lang | Title | Issues |",
    "|---|---:|---|---|---|---|---|---|---|---|",
    ...rows.map((row) =>
      [
        row.requestedUrl,
        String(row.status),
        row.finalUrl,
        row.canonical || "-",
        row.robotsMeta || "-",
        row.xRobotsTag || "-",
        row.htmlLang || "-",
        row.expectedLang,
        row.title || "-",
        row.issues.length > 0 ? row.issues.join(", ") : "-",
      ]
        .map((value) => String(value).replaceAll("|", "\\|"))
        .join(" | ")
        .replace(/^/, "| ")
        .replace(/$/, " |"),
    ),
  ].join("\n");
}

async function mapLimited(items, limit, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function runWorker() {
    while (nextIndex < items.length) {
      const currentIndex = nextIndex;
      nextIndex += 1;
      results[currentIndex] = await worker(items[currentIndex]);
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, runWorker));
  return results;
}

async function main() {
  const sitemapResponse = await fetchWithoutRedirects(sitemapUrl);
  if (sitemapResponse.status !== 200) {
    throw new Error(`Sitemap returned HTTP ${sitemapResponse.status}: ${sitemapUrl}`);
  }

  const sitemapXml = await sitemapResponse.text();
  const entries = extractSitemapEntries(sitemapXml);
  const urls = entries.map((entry) => entry.loc);
  const duplicates = urls.filter((url, index) => urls.indexOf(url) !== index);
  const rows = await mapLimited(entries, CONCURRENCY, inspectUrlForReport);
  const objectiveFailures = rows.flatMap((row) => row.issues.map((issue) => ({ url: row.requestedUrl, issue })));

  duplicates.forEach((url) => objectiveFailures.push({ url, issue: "duplicate_sitemap_url" }));

  const now = new Date().toISOString();
  const report = [
    "# Applin Production Indexing Audit",
    "",
    `Generated at: ${now}`,
    `Sitemap: ${sitemapUrl}`,
    `URLs inspected: ${urls.length}`,
    `Objective failures: ${objectiveFailures.length}`,
    "",
    "## Duplicate Sitemap URLs",
    ...sectionRows([...new Set(duplicates)].map((url) => `- ${url}`)),
    "",
    "## URLs With Non-200 Status",
    ...sectionRows(rows.filter((row) => row.status !== 200).map((row) => `- ${row.status} ${row.requestedUrl}`)),
    "",
    "## Redirects Found",
    ...sectionRows(rows.filter((row) => row.redirects.length > 0).map((row) => `- ${row.requestedUrl}: ${formatRedirects(row.redirects)}`)),
    "",
    "## Canonical Problems",
    ...sectionRows(rows.filter((row) => row.issues.some((issue) => issue.includes("canonical"))).map((row) => `- ${row.requestedUrl}: canonical=${row.canonical || "-"}, final=${row.finalUrl}`)),
    "",
    "## Language And Hreflang Problems",
    ...sectionRows(rows.filter((row) => row.issues.some((issue) => issue.includes("lang"))).map((row) => `- ${row.requestedUrl}: lang=${row.htmlLang || "-"}, expected=${row.expectedLang}, hreflang=${formatHreflang(row.hreflang)}`)),
    "",
    "## Full Table",
    markdownTable(rows),
    "",
  ].join("\n");

  mkdirSync(path.dirname(reportPath), { recursive: true });
  writeFileSync(reportPath, report);
  console.log(report);
  console.log(`\nReport written to ${reportPath}`);

  if (objectiveFailures.length > 0) {
    process.exitCode = 1;
  }
}

function sectionRows(rows) {
  return rows.length > 0 ? rows : ["- None"];
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
