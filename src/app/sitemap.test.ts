import { describe, it, expect } from "vitest";
import sitemap from "./sitemap";

describe("Sitemap Generation & Google Image Sitemap (sitemap.ts)", () => {
  it("generates valid sitemap entries for static, blog, author and hub pages", () => {
    const entries = sitemap();
    expect(entries.length).toBeGreaterThan(30);

    // Static pages
    const home = entries.find((e) => e.url === "https://applin.com.br");
    expect(home).toBeDefined();
    expect(home?.priority).toBe(1);
    expect(home?.images).toContain("https://applin.com.br/opengraph-image");

    const blogHub = entries.find((e) => e.url === "https://applin.com.br/blog");
    expect(blogHub).toBeDefined();
    expect(blogHub?.priority).toBe(0.9);
  });

  it("enriches all published blog posts with image metadata pointing to CDN", () => {
    const entries = sitemap();
    const blogPosts = entries.filter((e) => e.url.startsWith("https://applin.com.br/blog/"));

    expect(blogPosts.length).toBeGreaterThan(0);

    for (const post of blogPosts) {
      if (post.images) {
        expect(Array.isArray(post.images)).toBe(true);
        expect(post.images.length).toBeGreaterThanOrEqual(1);

        for (const imgUrl of post.images) {
          expect(imgUrl).toMatch(/^https:\/\//);
          // Image should either be from the CDN or open graph fallback
          expect(
            imgUrl.startsWith("https://cdn.applin.com.br") ||
            imgUrl.startsWith("https://applin.com.br")
          ).toBe(true);
        }
      }
    }
  });

  it("includes correct CDN cover images for tech internship resume article", () => {
    const entries = sitemap();
    const techPost = entries.find(
      (e) => e.url === "https://applin.com.br/blog/curriculo-estagio-tecnologia"
    );

    expect(techPost).toBeDefined();
    expect(techPost?.images).toBeDefined();
    expect(techPost?.images).toContain(
      "https://cdn.applin.com.br/blog/articles/tech-internship-resume/cover-horizontal.webp"
    );
    expect(techPost?.images).toContain(
      "https://cdn.applin.com.br/blog/articles/tech-internship-resume/cover-square.webp"
    );
  });
});
