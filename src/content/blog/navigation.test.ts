import { describe, expect, it } from "vitest";
import { BLOG_NAVIGATION } from "./navigation";
import { BLOG_TOPIC_INDEXING_ENABLED, getBlogTopicSlug, getBlogTopics, getIndexableBlogTopics } from "@/lib/seo/blog";

describe("blog navigation", () => {
  it("only links to generated topic pages", () => {
    const generatedTopics = new Set(getBlogTopics().map(getBlogTopicSlug));
    const navigationTopics = BLOG_NAVIGATION.flatMap((section) => section.topics)
      .map((topic) => topic.href.split("/").pop())
      .filter((topic): topic is string => Boolean(topic));

    expect(navigationTopics.every((topic) => generatedTopics.has(topic))).toBe(true);
  });

  it("keeps topic hubs out of the index until they are intentionally enabled", () => {
    const allTopics = getBlogTopics();
    const indexableTopics = getIndexableBlogTopics();

    expect(BLOG_TOPIC_INDEXING_ENABLED).toBe(false);
    expect(indexableTopics).toEqual([]);
    expect(indexableTopics.length).toBeLessThan(allTopics.length);
  });
});
