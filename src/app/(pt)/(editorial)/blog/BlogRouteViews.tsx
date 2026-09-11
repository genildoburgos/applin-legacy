import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogArticleLayout from "@/components/blog/BlogArticleLayout";
import StructuredData, { buildBlogPostingStructuredData } from "@/components/seo/StructuredData";
import { getBlogContentByArticleId } from "@/content/blog";
import type { BlogLocale, BlogPostSlug } from "@/lib/seo/blog";
import {
  BLOG_SITE_URL,
  buildBlogArticleMetadata,
  getBlogHubPath,
  getBlogOpenGraphLocale,
  getBlogPostBySlug,
  getBlogStaticParams,
} from "@/lib/seo/blog";

const ogImage = {
  url: `${BLOG_SITE_URL}/opengraph-image`,
  width: 1200,
  height: 630,
  alt: "Applin - Currículo com IA e Score ATS",
};

const hubMetadata = {
  "pt-BR": {
    title: "Blog Applin | Guias de Currículo ATS, IA e Carreira",
    description:
      "Guias práticos sobre currículo ATS, otimização com IA e carreira para candidatos que querem preparar currículos mais claros para vagas reais.",
    h1: "Guias para preparar currículos mais claros para vagas reais.",
    intro:
      "Conteúdos práticos para candidatos entenderem sistemas ATS, estrutura de palavras-chave e uso consciente de IA na adaptação para processos seletivos.",
    notFoundTitle: "Artigo não encontrado | Applin",
  },
} as const satisfies Record<BlogLocale, { title: string; description: string; h1: string; intro: string; notFoundTitle: string }>;

export function getBlogArticleStaticParams(locale: BlogLocale) {
  return getBlogStaticParams(locale);
}
export function buildBlogHubMetadata(locale: BlogLocale): Metadata {
  const content = hubMetadata[locale];
  const path = getBlogHubPath(locale);

  return {
    metadataBase: new URL("https://applin.com.br"),
    title: content.title,
    description: content.description,
    alternates: {
      canonical: `${BLOG_SITE_URL}${path}`,
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: content.title,
      description: content.description,
      url: `${BLOG_SITE_URL}${path}`,
      type: "website",
      siteName: "Applin",
      locale: getBlogOpenGraphLocale(locale),
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: content.title,
      description: content.description,
      images: [ogImage],
    },
  };
}

export async function buildBlogArticleRouteMetadata(locale: BlogLocale, slug: string): Promise<Metadata> {
  const post = getBlogPostBySlug(locale, slug);

  if (!post || post.status !== "published") {
    return {
      metadataBase: new URL("https://applin.com.br"),
      title: hubMetadata[locale].notFoundTitle,
      robots: { index: false, follow: true },
    };
  }

  return buildBlogArticleMetadata(post);
}

export async function BlogArticleRoute({ locale, slug }: { locale: BlogLocale; slug: BlogPostSlug }) {
  const post = getBlogPostBySlug(locale, slug);

  if (!post || post.status !== "published") {
    notFound();
  }

  const Content = await getBlogContentByArticleId(post.articleId, post.locale);

  if (!Content) {
    notFound();
  }

  return (
    <>
      <StructuredData data={buildBlogPostingStructuredData(post)} />
      <BlogArticleLayout post={{ ...post, slug }} Content={Content} />
    </>
  );
}
