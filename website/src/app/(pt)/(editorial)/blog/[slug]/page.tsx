import type { Metadata } from "next";
import { BlogArticleRoute, buildBlogArticleRouteMetadata, getBlogArticleStaticParams } from "@/app/(pt)/(editorial)/blog/BlogRouteViews";
import type { BlogPostSlug } from "@/lib/seo/blog";

type BlogArticleParams = {
  slug: BlogPostSlug;
};

interface BlogArticlePageProps {
  params: Promise<BlogArticleParams>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getBlogArticleStaticParams("pt-BR");
}

export async function generateMetadata({ params }: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  return buildBlogArticleRouteMetadata("pt-BR", slug);
}

export default async function BlogArticlePage({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  return <BlogArticleRoute locale="pt-BR" slug={slug} />;
}
