import type { Metadata } from "next";
import Link from "next/link";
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
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6 py-20">
        <div className="max-w-3xl">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-primary">Blog Applin</p>
          <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-6xl">
            Guias para preparar currículos mais claros para vagas reais.
          </h1>
          <p className="mt-6 text-lg leading-8 text-muted-foreground">
            Conteúdos para candidatos entenderem currículo ATS, palavras-chave, estrutura profissional e uso responsável de IA na adaptação para vagas.
          </p>
        </div>

        {posts.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card p-6 text-muted-foreground">
            Novos guias serão publicados em breve.
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {posts.map((post) => (
              <article key={post.slug} className="rounded-3xl border border-border bg-card p-6 shadow-sm">
                <p className="text-sm text-muted-foreground">
                  {post.readingTime} · Atualizado em <time dateTime={post.updatedAt}>{post.updatedAt}</time>
                </p>
                <h2 className="mt-4 text-2xl font-semibold leading-tight text-foreground">
                  <Link href={`/blog/${post.slug}`} className="hover:text-primary">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-4 text-muted-foreground">{post.excerpt}</p>
                <Link
                  href={`/blog/${post.slug}`}
                  className="mt-6 inline-flex font-semibold text-primary hover:text-primary/80"
                  aria-label={`Ler artigo: ${post.title}`}
                >
                  Ler guia completo
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
