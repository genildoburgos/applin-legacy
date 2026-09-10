import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogArchiveGrid from "@/components/blog/BlogArchiveGrid";
import BlogBreadcrumb from "@/components/blog/BlogBreadcrumb";
import StructuredData from "@/components/seo/StructuredData";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import type { BlogPost } from "@/lib/seo/blog";
import { BLOG_SITE_URL, getBlogEditorialTopics, getBlogPostUrl, getBlogPostsByTopic, getBlogTopicSlug, getBlogTopicUrl, getBlogTopics, isIndexableBlogTopic } from "@/lib/seo/blog";
import { getBlogTopicBySlug } from "@/content/blog/topics";

export const dynamicParams = false;

export function generateStaticParams() {
  const tags = getBlogTopics().map(getBlogTopicSlug);
  const editorialTopics = getBlogEditorialTopics()
    .map((topic) => topic.slug)
    .filter((topic) => getBlogPostsByTopic(topic).length > 0);
  return [...new Set([...tags, ...editorialTopics])].map((topic) => ({ topic }));
}

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const { topic } = await params;
  const posts = getBlogPostsByTopic(topic);
  const label = getBlogTopicBySlug(topic)?.label ?? posts[0]?.tags.find((tag) => getBlogTopicSlug(tag) === topic);
  const canonical = `${BLOG_SITE_URL}/blog/topicos/${topic}`;
  const title = label ? `${label} | Tópico | Blog Applin` : "Tópico não encontrado | Blog Applin";
  const description = label ? `Artigos do Blog Applin sobre ${label}.` : "Tópico não encontrado no Blog Applin.";
  return { metadataBase: new URL(BLOG_SITE_URL), title, description, alternates: { canonical }, robots: { index: Boolean(label) && isIndexableBlogTopic(topic), follow: true }, openGraph: { title, description, url: canonical, type: "website", siteName: "Applin", locale: "pt_BR", images: [{ url: `${BLOG_SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: title }] }, twitter: { card: "summary_large_image", title, description, images: [`${BLOG_SITE_URL}/opengraph-image`] } };
}

export default async function BlogTopicPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  const posts = getBlogPostsByTopic(topic, "pt-BR", blogPostsFromRegistry as readonly BlogPost[]);
  const label = getBlogTopicBySlug(topic)?.label ?? posts[0]?.tags.find((tag) => getBlogTopicSlug(tag) === topic);
  if (!label) notFound();

  const pageUrl = `https://applin.com.br${getBlogTopicUrl(label)}`;
  const indexable = isIndexableBlogTopic(topic, "pt-BR", blogPostsFromRegistry as readonly BlogPost[]);

  return (
    <>
      {indexable && <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "@id": `${pageUrl}#webpage`,
          url: pageUrl,
          name: `${label} | Tópico | Blog Applin`,
          description: `Artigos do Blog Applin sobre ${label}.`,
          isPartOf: { "@id": "https://applin.com.br/#website" },
          publisher: { "@id": "https://applin.com.br/#organization" },
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: posts.length,
            itemListElement: posts.map((post, index) => ({
              "@type": "ListItem",
              position: index + 1,
              url: `https://applin.com.br${getBlogPostUrl(post)}`,
              name: post.title,
            })),
          },
        }}
      />}
      <main className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <BlogBreadcrumb title={label} category="Tópicos" categoryHref="/blog" />
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Tópico</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl">{label}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">Explore os conteúdos relacionados a este tema no Blog Applin.</p>
        <div className="mt-10"><BlogArchiveGrid posts={posts} /></div>
      </main>
    </>
  );
}
