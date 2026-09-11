import type { Metadata } from "next";
import BlogArchiveGrid from "@/components/blog/BlogArchiveGrid";
import BlogHubClusterSection from "@/components/blog/BlogHubClusterSection";
import BlogHubFaq from "@/components/blog/BlogHubFaq";
import BlogBreadcrumb from "@/components/blog/BlogBreadcrumb";
import StructuredData from "@/components/seo/StructuredData";
import { BLOG_HUB_BY_ID, CLUSTER_TO_HUB, type BlogHubId } from "@/content/blog/hubs";
import { blogPostsFromRegistry } from "@/content/blog/registry";
import { BLOG_SITE_URL, getBlogPostUrl, getPublishedBlogPosts, type BlogPost } from "@/lib/seo/blog";

const posts = blogPostsFromRegistry as readonly BlogPost[];

export function buildBlogEditorialHubMetadata(id: BlogHubId): Metadata {
  const hub = BLOG_HUB_BY_ID[id];
  return {
    metadataBase: new URL(BLOG_SITE_URL), title: hub.title, description: hub.description,
    alternates: { canonical: `${BLOG_SITE_URL}${hub.path}` }, robots: { index: true, follow: true },
    openGraph: { title: hub.title, description: hub.description, url: `${BLOG_SITE_URL}${hub.path}`, type: "website", siteName: "Applin", locale: "pt_BR", images: [{ url: `${BLOG_SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: hub.title }] },
  };
}

export function getBlogHubPosts(id: BlogHubId): BlogPost[] {
  return getPublishedBlogPosts("pt-BR", posts).filter((post) => getHubIdForPost(post) === id);
}

function getHubIdForPost(post: BlogPost): BlogHubId {
  return CLUSTER_TO_HUB[post.cluster];
}

export function buildBlogHubStructuredData(id: BlogHubId, hubPosts: readonly BlogPost[]) {
  const hub = BLOG_HUB_BY_ID[id];
  const pageUrl = `${BLOG_SITE_URL}${hub.path}`;
  const questions = hub.clusters.flatMap((cluster) => cluster.questions);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        url: pageUrl,
        name: hub.title,
        description: hub.description,
        isPartOf: { "@id": `${BLOG_SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: hubPosts.length,
          itemListElement: hubPosts.map((post, index) => ({ "@type": "ListItem", position: index + 1, url: `${BLOG_SITE_URL}${getBlogPostUrl(post)}`, name: post.title })),
        },
      },
      ...(questions.length > 0 ? [{
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: questions.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
      }] : []),
    ],
  };
}

export function BlogEditorialHubPage({ id }: { id: BlogHubId }) {
  const hub = BLOG_HUB_BY_ID[id];
  const hubPosts = getBlogHubPosts(id);
  const featured = hubPosts.filter((post) => hub.shortcutArticleIds.includes(post.articleId)).slice(0, 3);
  const clusterPosts = new Map(hub.clusters.map((cluster) => [cluster.id, hubPosts.filter((post) => post.cluster === cluster.id)]));
  const faqItems = hub.clusters.flatMap((cluster) => cluster.questions);
  return <>
    <StructuredData data={buildBlogHubStructuredData(id, hubPosts)} />
    <main className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 md:py-16">
      <BlogBreadcrumb title={hub.label} category="Blog Applin" categoryHref="/blog" />
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Hub editorial</p>
      <div>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl">{hub.title}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">{hub.intro}</p>
      </div>
      {featured.length > 0 && <section aria-labelledby={`${id}-featured`}><h2 id={`${id}-featured`} className="mb-5 text-2xl font-bold">Artigos em destaque</h2><BlogArchiveGrid posts={featured} /></section>}
      <section aria-labelledby={`${id}-all`}><h2 id={`${id}-all`} className="mb-5 text-2xl font-bold">Todos os artigos de {hub.label.toLocaleLowerCase("pt-BR")}</h2><BlogArchiveGrid posts={hubPosts} /></section>
      <div className="space-y-12">
        {hub.clusters.map((cluster) => <BlogHubClusterSection key={cluster.id} id={`${id}-${cluster.id}`} title={cluster.title} description={cluster.description} posts={clusterPosts.get(cluster.id) ?? []} />)}
      </div>
      <BlogHubFaq items={faqItems} />
    </main>
  </>;
}
