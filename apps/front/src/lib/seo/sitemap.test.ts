import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import nextConfig from "../../../next.config";
import { blogPosts, getBlogPostUrl, getPublishedBlogPosts, SITE_URL } from "@/lib/seo/blog";
import {
  isNonIndexableRoute,
  knownRedirectPaths,
  nonIndexableCampaignRoutes,
  nonIndexableOperationalRoutePrefixes,
} from "@/lib/seo/indexable-routes";

function getSitemapPaths() {
  return sitemap().map((entry) => new URL(entry.url).pathname);
}

describe("sitemap", () => {
  it("emits no duplicate URLs", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("keeps operational, campaign, redirects and noindex routes out of the sitemap", () => {
    const paths = getSitemapPaths();
    const explicitNoindexPaths = [
      ...nonIndexableOperationalRoutePrefixes,
      ...nonIndexableCampaignRoutes,
      ...knownRedirectPaths,
    ];

    explicitNoindexPaths.forEach((path) => {
      expect(isNonIndexableRoute(path)).toBe(true);
      expect(paths).not.toContain(path);
    });
  });

  it("keeps known redirects out of the sitemap", () => {
    const paths = getSitemapPaths();

    knownRedirectPaths.forEach((path) => {
      expect(paths).not.toContain(path);
    });
  });

  it("keeps Next.js redirect sources out of the sitemap and avoids redirect loops", async () => {
    const paths = getSitemapPaths();
    const redirects = nextConfig.redirects ? await nextConfig.redirects() : [];
    const sources = redirects.map((redirect) => redirect.source);
    const destinations = redirects.map((redirect) => redirect.destination);

    sources.forEach((source) => {
      expect(paths).not.toContain(source);
    });
    redirects.forEach((redirect) => {
      expect(redirect.destination).not.toBe(redirect.source);
      expect(sources).not.toContain(redirect.destination);
    });
    destinations.forEach((destination) => {
      expect(destination).toMatch(/^\/[A-Za-z0-9/_-]*$/);
    });
  });

  it("derives blog article routes from published registry entries", () => {
    const urls = sitemap().map((entry) => entry.url);
    const publishedBlogUrls = blogPosts
      .filter((post) => post.status === "published")
      .map((post) => `${SITE_URL}${getBlogPostUrl(post)}`);
    const draftBlogUrls = blogPosts
      .filter((post) => post.status !== "published")
      .map((post) => `${SITE_URL}${getBlogPostUrl(post)}`);

    publishedBlogUrls.forEach((url) => {
      expect(urls).toContain(url);
    });
    draftBlogUrls.forEach((url) => {
      expect(urls).not.toContain(url);
    });
  });

  it("includes localized institutional legal and template routes with alternates", () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain(`${SITE_URL}/en/terms`);
    expect(urls).toContain(`${SITE_URL}/es/privacidad`);
    expect(urls).toContain(`${SITE_URL}/en/free-resume-template`);
    expect(urls).toContain(`${SITE_URL}/es/plantilla-curriculum-gratis`);

    const privacyEntry = entries.find((entry) => entry.url === `${SITE_URL}/en/privacy`);
    expect(privacyEntry?.alternates?.languages).toMatchObject({
      "pt-BR": `${SITE_URL}/privacidade`,
      "en-US": `${SITE_URL}/en/privacy`,
      es: `${SITE_URL}/es/privacidad`,
      "x-default": `${SITE_URL}/en/privacy`,
    });
  });

  it("emits only absolute sitemap URLs", () => {
    sitemap().forEach((entry) => {
      expect(entry.url).toMatch(/^https:\/\/applin\.com\.br\//);
      Object.values(entry.alternates?.languages ?? {}).forEach((href) => {
        expect(href).toMatch(/^https:\/\/applin\.com\.br\//);
      });
    });
  });

  it("uses real editorial dates for blog lastModified values", () => {
    const entries = sitemap();

    getPublishedBlogPosts().forEach((post) => {
      const entry = entries.find((candidate) => candidate.url === `${SITE_URL}${getBlogPostUrl(post)}`);
      expect(entry?.lastModified).toBe(post.updatedAt);
    });
  });
});
