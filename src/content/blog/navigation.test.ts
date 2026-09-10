import { describe, expect, it } from "vitest";
import { BLOG_HUBS, CLUSTER_TO_HUB } from "./hubs";
import { BLOG_NAVIGATION } from "./navigation";
import { blogPostsFromRegistry } from "./registry";

describe("blog hubs", () => {
  it("configures exactly five hubs and derives navigation from them", () => {
    expect(BLOG_HUBS).toHaveLength(5);
    expect(BLOG_NAVIGATION.map((item) => item.href)).toEqual(BLOG_HUBS.map((hub) => hub.path));
    expect(BLOG_NAVIGATION.flatMap((section) => section.topics).every((item) => !item.href.includes("/topicos/"))).toBe(true);
  });

  it("associates every published article cluster with a valid hub", () => {
    const ids = new Set(BLOG_HUBS.map((hub) => hub.id));
    for (const post of blogPostsFromRegistry.filter((post) => post.status === "published")) expect(ids.has(CLUSTER_TO_HUB[post.cluster])).toBe(true);
  });
});
