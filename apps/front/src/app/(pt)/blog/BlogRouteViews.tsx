import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogArticleLayout from "@/components/blog/BlogArticleLayout";
import BlogHubView from "@/components/blog/BlogHubView";
import StructuredData, { buildBlogIndexStructuredData, buildBlogPostingStructuredData } from "@/components/seo/StructuredData";
import { getBlogContentByArticleId } from "@/content/blog";
import type { BlogLocale, BlogPostSlug } from "@/lib/seo/blog";
import {
  BLOG_LOCALE_HUB_LABELS,
  buildBlogArticleMetadata,
  getBlogHubAlternates,
  getBlogHubLastModified,
  getBlogHubPath,
  getBlogOpenGraphLocale,
  getBlogPostBySlug,
  getBlogStaticParams,
  getPublishedBlogPosts,
} from "@/lib/seo/blog";

const ogImage = {
  url: "/opengraph-image",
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
  "en-US": {
    title: "Applin Blog | ATS Resume, AI and Career Guides",
    description:
      "Practical guides about ATS resumes, AI optimization and career documents for candidates who want clearer resumes for real jobs.",
    h1: "Guides to build clearer resumes for real jobs.",
    intro:
      "Practical content for candidates who want to understand ATS systems, keyword structure and responsible AI use in resume adaptation.",
    notFoundTitle: "Article not found | Applin",
  },
  "es-ES": {
    title: "Blog Applin | Guías de Currículum ATS, IA y Carrera",
    description:
      "Guías prácticas sobre currículum ATS, optimización con IA y carrera para candidatos que quieren preparar currículums más claros.",
    h1: "Guías para preparar currículums más claros para vacantes reales.",
    intro:
      "Contenido práctico para candidatos que quieren entender sistemas ATS, estructura de palabras clave y uso responsable de IA al adaptar su currículum.",
    notFoundTitle: "Artículo no encontrado | Applin",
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
      canonical: path,
      languages: getBlogHubAlternates(),
    },
    robots: { index: true, follow: true },
    openGraph: {
      title: content.title,
      description: content.description,
      url: path,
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

export function BlogIndexRoute({ locale }: { locale: BlogLocale }) {
  const posts = getPublishedBlogPosts(locale);
  const content = hubMetadata[locale];
  const labels = BLOG_LOCALE_HUB_LABELS[locale];

  return (
    <>
      <StructuredData data={buildBlogIndexStructuredData(posts, locale)} />
      <div className="mx-auto w-full max-w-6xl px-6 py-12 md:py-20">
        <header className="mb-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            <span>{labels.blogName}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            {content.h1}
          </h1>
          <p className="text-base text-muted-foreground md:text-lg leading-relaxed">
            {content.intro}
          </p>
        </header>

        <Suspense fallback={<div className="h-60 bg-muted/10 rounded-2xl animate-pulse" />}>
          <BlogHubView posts={posts} locale={locale} />
        </Suspense>
      </div>
    </>
  );
}

export async function buildBlogArticleRouteMetadata(locale: BlogLocale, slug: string): Promise<Metadata> {
  const post = getBlogPostBySlug(locale, slug);

  if (!post || post.status !== "published") {
    return {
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

export function getBlogHubSitemapLastModified(locale: BlogLocale) {
  return getBlogHubLastModified(locale);
}
