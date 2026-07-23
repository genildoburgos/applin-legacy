import { describe, expect, it } from "vitest";
import { buildBlogPostingStructuredData } from "@/components/seo/StructuredData";
import type { BlogPost } from "@/lib/seo/blog";
import {
  getPublishedBlogPostStaticParams,
  getPublishedBlogPosts,
  getRelatedBlogPosts,
} from "@/lib/seo/blog";

const publishedPost: BlogPost = {
  slug: "curriculo-ats-o-que-e",
  status: "published",
  title: "Publicado",
  description: "Descrição publicada",
  excerpt: "Resumo publicado",
  category: "Currículo ATS",
  commercialTarget: "/canvas",
  relatedSlugs: ["curriculo-ats-o-que-e", "draft-post", "missing-post"],
  publishedAt: "2026-07-23",
  updatedAt: "2026-07-23",
  readingTime: "5 min",
  authorName: "Equipe Applin",
  heroAnswer: "Resposta rápida publicada.",
  tags: ["currículo ATS"],
  faq: [
    {
      question: "Pergunta visível?",
      answer: "Resposta visível.",
    },
  ],
};

const draftPost: BlogPost = {
  slug: "draft-post",
  status: "draft",
  title: "Rascunho",
  description: "Descrição rascunho",
  excerpt: "Resumo rascunho",
  category: "Rascunho",
  commercialTarget: "/curriculo-com-ia",
  relatedSlugs: [],
  publishedAt: "2026-07-23",
  updatedAt: "2026-07-23",
  readingTime: "4 min",
  authorName: "Equipe Applin",
  heroAnswer: "Resposta rápida rascunho.",
  tags: ["rascunho"],
};

const posts = [publishedPost, draftPost] satisfies readonly BlogPost[];

describe("blog SEO helpers", () => {
  it("returns only published posts", () => {
    expect(getPublishedBlogPosts(posts).map((post) => post.slug)).toEqual(["curriculo-ats-o-que-e"]);
  });

  it("keeps draft posts out of static params", () => {
    expect(getPublishedBlogPostStaticParams(posts)).toEqual([{ slug: "curriculo-ats-o-que-e" }]);
  });

  it("does not relate an article to itself or to drafts", () => {
    expect(getRelatedBlogPosts("curriculo-ats-o-que-e", posts)).toEqual([]);
  });

  it("omits FAQPage schema when the post has no visible FAQ", () => {
    const structuredData = buildBlogPostingStructuredData(draftPost);
    expect(JSON.stringify(structuredData)).not.toContain("FAQPage");
  });

  it("includes FAQPage schema when the post has visible FAQ items", () => {
    const structuredData = buildBlogPostingStructuredData(publishedPost);
    expect(JSON.stringify(structuredData)).toContain("FAQPage");
    expect(JSON.stringify(structuredData)).toContain("Pergunta visível?");
  });
});
