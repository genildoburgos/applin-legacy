import type { Metadata } from "next";
import { BlogArticleRoute, buildBlogArticleRouteMetadata, getBlogArticleStaticParams } from "@/app/(pt)/blog/BlogRouteViews";
import type { BlogPostSlug } from "@/lib/seo/blog";

type BlogArticleParams = {
  slug: BlogPostSlug;
};

interface BlogArticlePageProps {
  params: Promise<BlogArticleParams>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getBlogArticleStaticParams("es-ES");
}

export async function generateMetadata({ params }: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  return buildBlogArticleRouteMetadata("es-ES", slug);
}

export default async function SpanishBlogArticlePage({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  return <BlogArticleRoute locale="es-ES" slug={slug} />;
}
