import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogArchiveGrid from "@/components/blog/BlogArchiveGrid";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import type { BlogPost } from "@/lib/seo/blog";
import { getBlogPostsByTopic, getBlogTopicSlug, getBlogTopicUrl, getBlogTopics } from "@/lib/seo/blog";

export const dynamicParams = false;

export function generateStaticParams() {
  return getBlogTopics().map((topic) => ({ topic: getBlogTopicSlug(topic) }));
}

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const { topic } = await params;
  const posts = getBlogPostsByTopic(topic);
  const label = posts[0]?.tags.find((tag) => getBlogTopicSlug(tag) === topic);
  return label ? { metadataBase: new URL("https://applin.com.br"), title: `${label} | Tópico | Blog Applin`, description: `Artigos do Blog Applin sobre ${label}.`, alternates: { canonical: getBlogTopicUrl(label) } } : { metadataBase: new URL("https://applin.com.br"), title: "Tópico não encontrado | Blog Applin", robots: { index: false } };
}

export default async function BlogTopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  const posts = getBlogPostsByTopic(topic, "pt-BR", blogPostsFromRegistry as readonly BlogPost[]);
  const label = posts[0]?.tags.find((tag) => getBlogTopicSlug(tag) === topic);
  if (!label) notFound();

  return (
    <main className="mx-auto max-w-6xl px-6 py-16 md:py-24">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Tópico</p>
      <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl">{label}</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">Explore os conteúdos relacionados a este tema no Blog Applin.</p>
      <div className="mt-10"><BlogArchiveGrid posts={posts} /></div>
    </main>
  );
}
