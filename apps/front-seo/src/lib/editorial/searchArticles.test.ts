import fc from "fast-check";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import { searchArticles } from "./searchArticles";

const normalize = (value: string) => value.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

describe("searchArticles", () => {
  // Feature: seo-media-portal-foundation, Property 3: Search Filtering Correctness
  it("returns only articles containing the normalized query", () => {
    fc.assert(fc.property(fc.subarray(blogPostsFromRegistry), fc.string({ minLength: 2, maxLength: 20 }), (articles, query) => {
      const normalizedQuery = normalize(query.trim());
      const results = searchArticles(articles, query);
      for (const { article } of results) {
        expect([article.title, article.description, article.excerpt, article.category]
          .some((field) => normalize(field).includes(normalizedQuery))).toBe(true);
      }
    }), { numRuns: 100 });
  });
});
