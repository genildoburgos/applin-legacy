import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogArchiveGrid from "@/components/blog/BlogArchiveGrid";
import StructuredData from "@/components/seo/StructuredData";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import type { BlogPost } from "@/lib/seo/blog";
import { BLOG_SITE_URL, getBlogAuthorSlug, getBlogAuthorUrl, getBlogAuthors, getBlogPostsByAuthor } from "@/lib/seo/blog";

export const dynamicParams = false;

export function generateStaticParams() {
  return getBlogAuthors().map((author) => ({ author: getBlogAuthorSlug(author) }));
}

export async function generateMetadata({ params }: { params: Promise<{ author: string }> }): Promise<Metadata> {
  const { author } = await params;
  const posts = getBlogPostsByAuthor(author);
  const name = posts[0]?.authorName;
  const canonical = name ? `${BLOG_SITE_URL}${getBlogAuthorUrl(name)}` : `${BLOG_SITE_URL}/blog/autor/${author}`;
  const title = name ? `${name} | Autoria | Blog Applin` : "Autor não encontrado | Blog Applin";
  const description = name ? `Artigos de ${name} sobre currículo, carreira e empregabilidade.` : "Autor não encontrado no Blog Applin.";
  return { metadataBase: new URL(BLOG_SITE_URL), title, description, alternates: { canonical }, robots: { index: Boolean(name), follow: true }, openGraph: { title, description, url: canonical, type: "profile", siteName: "Applin", locale: "pt_BR", images: [{ url: `${BLOG_SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: title }] }, twitter: { card: "summary_large_image", title, description, images: [`${BLOG_SITE_URL}/opengraph-image`] } };
}

export default async function BlogAuthorPage({ params }: { params: Promise<{ author: string }> }) {
  const { author } = await params;
  const posts = getBlogPostsByAuthor(author, "pt-BR", blogPostsFromRegistry as readonly BlogPost[]);
  const name = posts[0]?.authorName;
  if (!name) notFound();

  return (
    <>
      <StructuredData data={{ "@context": "https://schema.org", "@type": "ProfilePage", url: `https://applin.com.br${getBlogAuthorUrl(name)}`, mainEntity: { "@type": "Person", name, url: `https://applin.com.br${getBlogAuthorUrl(name)}`, sameAs: ["https://www.linkedin.com/in/genildo-burgos/"] } }} />
      <main className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Autoria</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl">Artigos de {name}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">Conteúdos práticos para preparar currículos mais claros e tomar decisões melhores na carreira.</p>
        <p className="mt-4 text-sm text-muted-foreground">{posts.length} {posts.length === 1 ? "publicação" : "publicações"}</p>
        <div className="mt-10"><BlogArchiveGrid posts={posts} /></div>
      </main>
    </>
  );
}
