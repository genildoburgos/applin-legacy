import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogArticleLayout from "@/components/blog/BlogArticleLayout";
import StructuredData, { buildBlogPostingStructuredData } from "@/components/seo/StructuredData";
import { getBlogContentBySlug } from "@/content/blog";
import type { BlogPostSlug } from "@/lib/seo/blog";
import {
  getBlogPostBySlug,
  getPublishedBlogPostStaticParams,
} from "@/lib/seo/blog";

const ogImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Applin - Currículo com IA e Score ATS",
};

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

  return {
    title: post.title,
    description: post.description,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: post.title,
      description: post.description,
      url: `/blog/${post.slug}`,
      type: "article",
      siteName: "Applin",
      locale: "pt_BR",
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      authors: [post.authorName],
      tags: [...post.tags],
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [ogImage],
    },
  };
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
