import type { Metadata } from "next";
import BlogHubView from "@/components/blog/BlogHubView";
import StructuredData, { buildBlogIndexStructuredData } from "@/components/seo/StructuredData";
import { getPublishedBlogPosts } from "@/lib/seo/blog";

const ogImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Applin - Currículo com IA e Score ATS",
};

export const metadata: Metadata = {
  title: "Blog Applin | Guias de Currículo ATS, IA e Carreira",
  description:
    "Guias práticos sobre currículo ATS, otimização com IA e carreira para candidatos que querem preparar currículos mais claros para vagas reais.",
  alternates: {
    canonical: "/blog",
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Blog Applin | Guias de Currículo ATS, IA e Carreira",
    description:
      "Conteúdos práticos sobre currículo ATS, otimização com IA e preparação para vagas reais.",
    url: "/blog",
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blog Applin | Guias de Currículo ATS, IA e Carreira",
    description: "Guias práticos para preparar currículos mais claros para vagas reais.",
    images: [ogImage],
  },
};

export default function BlogIndexPage() {
  const posts = getPublishedBlogPosts();

  return (
    <>
      <StructuredData data={buildBlogIndexStructuredData(posts)} />
      <div className="mx-auto w-full max-w-6xl px-6 py-12 md:py-20">
        {/* Header Header */}
        <header className="mb-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            <span>Blog Applin</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl">
            Guias para preparar currículos mais claros para vagas reais.
          </h1>
          <p className="text-base text-muted-foreground md:text-lg leading-relaxed">
            Conteúdos práticos para candidatos entenderem sistemas ATS, estrutura de palavras-chave e uso consciente de IA na adaptação para processos seletivos.
          </p>
        </header>

        {/* Dynamic Blog Hub View */}
        <BlogHubView posts={posts} />
      </div>
    </>
  );
}
