import type { ComponentType } from "react";
import type { BlogPostSlug } from "@/lib/seo/blog";
import CurriculoAtsOQueEContent from "./curriculo-ats-o-que-e";

export const blogContentBySlug = {
  "curriculo-ats-o-que-e": CurriculoAtsOQueEContent,
} satisfies Record<BlogPostSlug, ComponentType>;

export type BlogContentSlug = keyof typeof blogContentBySlug;

export const blogContentSlugs = Object.keys(blogContentBySlug) as BlogContentSlug[];

export function getBlogContentBySlug(slug: BlogPostSlug): ComponentType {
  return blogContentBySlug[slug];
}
