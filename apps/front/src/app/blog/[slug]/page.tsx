import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogArticleLayout from "@/components/blog/BlogArticleLayout";
import StructuredData, { buildBlogPostingStructuredData } from "@/components/seo/StructuredData";
import { getBlogContentBySlug } from "@/content/blog";
import type { BlogPostSlug } from "@/lib/seo/blog";
import {
  buildBlogArticleMetadata,
  getBlogPostBySlug,
  getPublishedBlogPostStaticParams,
} from "@/lib/seo/blog";

type BlogArticleParams = {
  slug: BlogPostSlug;
};

interface BlogArticlePageProps {
  params: Promise<BlogArticleParams>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getPublishedBlogPostStaticParams();
}

export async function generateMetadata({ params }: BlogArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post || post.status !== "published") {
    return {
      title: "Artigo não encontrado | Applin",
      robots: { index: false, follow: true },
    };
  }

  return buildBlogArticleMetadata(post);
}

export default async function BlogArticlePage({ params }: BlogArticlePageProps) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post || post.status !== "published") {
    notFound();
  }

  const Content = getBlogContentBySlug(slug);

  return (
    <>
      <StructuredData data={buildBlogPostingStructuredData(post)} />
      <BlogArticleLayout post={{ ...post, slug }} Content={Content} />
    </>
  );
}
