#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const DEFAULT_SITEMAP_URL = "https://applin.com.br/sitemap.xml";
const MAX_REDIRECTS = 10;
const sitemapUrl = process.argv[2] ?? DEFAULT_SITEMAP_URL;
const reportPath = path.join(process.cwd(), "reports", "indexing-audit-production.md");

function extractUrls(xml) {
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((match) => decodeXml(match[1]));
}

function decodeXml(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'");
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
    headers: {
      "user-agent": "ApplinIndexingAudit/1.0 (+https://applin.com.br)",
      accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    },
  });
}

async function inspectUrl(url) {
  const redirects = [];
  const seen = new Set([normalizeUrl(url)]);
  let currentUrl = url;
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
    throw new Error(`No response for ${url}`);
  }

  const contentType = getHeader(response.headers, "content-type");
  const xRobotsTag = getHeader(response.headers, "x-robots-tag");
  const contentLanguageHeader = getHeader(response.headers, "content-language");
  const html = contentType.includes("text/html") ? await response.text() : "";

  const canonical = findFirst(html, /<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i) ?? findFirst(html, /<link[^>]+href=["']([^"']+)["'][^>]*rel=["']canonical["'][^>]*>/i);
  const robotsMeta = findFirst(html, /<meta[^>]+name=["']robots["'][^>]*content=["']([^"']+)["'][^>]*>/i) ?? "";
  const htmlLang = findFirst(html, /<html[^>]+lang=["']([^"']+)["']/i) ?? "";
  const title = cleanText(findFirst(html, /<title[^>]*>([\s\S]*?)<\/title>/i) ?? "");
  const contentLanguageMeta = findFirst(html, /<meta[^>]+http-equiv=["']content-language["'][^>]*content=["']([^"']+)["'][^>]*>/i) ?? "";
  const hreflang = [...html.matchAll(/<link[^>]+rel=["']alternate["'][^>]*hreflang=["']([^"']+)["'][^>]*href=["']([^"']+)["'][^>]*>/gi)].map((match) => ({
    hreflang: match[1],
    href: match[2],
  }));

  const finalUrl = currentUrl;
  const expectedLang = expectedHtmlLangForUrl(finalUrl);

  return {
    requestedUrl: url,
    status: response.status,
    redirects,
    redirectLoop: loop,
    finalUrl,
    canonical: canonical ? new URL(canonical, finalUrl).toString() : "",
    robotsMeta,
    xRobotsTag,
    htmlLang,
    title,
    hreflang,
    contentLanguage: contentLanguageHeader || contentLanguageMeta,
    issues: buildIssues({
      requestedUrl: url,
      status: response.status,
      redirects,
      redirectLoop: loop,
      finalUrl,
      canonical: canonical ? new URL(canonical, finalUrl).toString() : "",
      robotsMeta,
      xRobotsTag,
      htmlLang,
      expectedLang,
      title,
      html,
    }),
  };
}

function findFirst(value, regex) {
  return regex.exec(value)?.[1];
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

function isPortugueseUrl(url) {
  const pathname = new URL(url).pathname;
  return !pathname.startsWith("/en/") && !pathname.startsWith("/es/");
}

function hasForeignLanguageSignals(title, html) {
  const sample = `${title}\n${html.slice(0, 12000)}`.toLowerCase();
  const englishSignals = ["ats resume", "career guides", "read full guide", "quick answer", "want to test your resume"];
  const spanishSignals = ["currículum ats", "guías de currículum", "leer guía", "respuesta rápida", "analizar currículum"];

  return englishSignals.some((signal) => sample.includes(signal)) || spanishSignals.some((signal) => sample.includes(signal));
}

function buildIssues(data) {
  const issues = [];
  const normalizedFinal = normalizeUrl(data.finalUrl);
  const normalizedRequested = normalizeUrl(data.requestedUrl);
  const normalizedCanonical = data.canonical ? normalizeUrl(data.canonical) : "";

  if (data.status === 404) issues.push("404");
  if (data.status >= 500) issues.push("5xx");
  if (data.redirectLoop) issues.push("redirect_loop");
  if (data.redirects.length > 0) issues.push("sitemap_url_redirects");
  if (normalizedRequested !== normalizedFinal && data.redirects.length === 0) issues.push("final_url_differs_without_redirect_chain");
  if (data.canonical && normalizedCanonical !== normalizedFinal) issues.push("canonical_differs_from_final_url");
  if (data.status === 200 && hasNoindex(data.robotsMeta, data.xRobotsTag)) issues.push("indexable_sitemap_url_has_noindex");
  if ((data.expectedLang === "en-US" || data.expectedLang === "es-ES") && data.htmlLang === "pt-BR") issues.push("localized_page_initial_html_lang_pt_br");
  if (data.status === 200 && isPortugueseUrl(data.finalUrl) && hasForeignLanguageSignals(data.title, data.html)) {
    issues.push("portuguese_url_has_english_or_spanish_content_signals");
  }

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
    "| URL | Status | Final | Canonical | Robots | X-Robots-Tag | Lang | Content-Language | Title | Issues |",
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
        row.contentLanguage || "-",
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

async function main() {
  const sitemapResponse = await fetchWithoutRedirects(sitemapUrl);
  if (sitemapResponse.status !== 200) {
    throw new Error(`Sitemap returned HTTP ${sitemapResponse.status}: ${sitemapUrl}`);
  }

  const sitemapXml = await sitemapResponse.text();
  const urls = extractUrls(sitemapXml);
  const duplicates = urls.filter((url, index) => urls.indexOf(url) !== index);
  const rows = [];

  for (const url of urls) {
    rows.push(await inspectUrl(url));
  }

  const objectiveFailures = rows.flatMap((row) => row.issues.map((issue) => ({ url: row.requestedUrl, issue })));
  duplicates.forEach((url) => objectiveFailures.push({ url, issue: "duplicate_sitemap_url" }));

  const now = new Date().toISOString();
  const report = [
    `# Applin Production Indexing Audit`,
    ``,
    `Generated at: ${now}`,
    `Sitemap: ${sitemapUrl}`,
    `URLs inspected: ${urls.length}`,
    `Objective failures: ${objectiveFailures.length}`,
    ``,
    `## URLs With Non-200 Status`,
    ...sectionRows(rows.filter((row) => row.status !== 200).map((row) => `- ${row.status} ${row.requestedUrl}`)),
    ``,
    `## Redirects Found`,
    ...sectionRows(rows.filter((row) => row.redirects.length > 0).map((row) => `- ${row.requestedUrl}: ${formatRedirects(row.redirects)}`)),
    ``,
    `## Canonical Divergences`,
    ...sectionRows(rows.filter((row) => row.issues.includes("canonical_differs_from_final_url")).map((row) => `- ${row.requestedUrl}: canonical ${row.canonical}, final ${row.finalUrl}`)),
    ``,
    `## Language Inconsistencies`,
    ...sectionRows(rows.filter((row) => row.issues.some((issue) => issue.includes("lang") || issue.includes("content"))).map((row) => `- ${row.requestedUrl}: lang=${row.htmlLang || "-"}, title=${row.title || "-"}`)),
    ``,
    `## Hreflang`,
    ...rows.map((row) => `- ${row.requestedUrl}: ${formatHreflang(row.hreflang)}`),
    ``,
    `## Full Table`,
    markdownTable(rows),
    ``,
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
