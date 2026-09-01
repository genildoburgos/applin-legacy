import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { blogPostsFromRegistry } from "@/content/blog/registry";

function getRecentPosts(count = 3) {
  return blogPostsFromRegistry
    .filter((p) => p.status === "published")
    .sort((a, b) => {
      const dateA = a.publishedAt ?? a.updatedAt;
      const dateB = b.publishedAt ?? b.updatedAt;
      return dateB.localeCompare(dateA);
    })
    .slice(0, count);
}

export default function BlogPreviewSection() {
  const posts = getRecentPosts(3);

  if (posts.length === 0) return null;

  return (
    <section
      id="blog-preview"
      className="bg-muted/40 py-20 md:py-28"
      aria-labelledby="blog-preview-title"
    >
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        {/* Cabeçalho */}
        <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Blog
            </p>
            <h2
              id="blog-preview-title"
              className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl"
            >
              Dicas para sua candidatura
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-foreground underline-offset-4 hover:underline"
          >
            Ver todos os artigos
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Grid de cards */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link
              key={post.articleId}
              href={`/blog/${post.slug}`}
              className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label={`Ler artigo: ${post.title}`}
            >
              {/* Imagem de capa */}
              {post.media?.coverHorizontal ? (
                <div className="relative aspect-[16/7] w-full overflow-hidden bg-muted">
                  <Image
                    src={post.media.coverHorizontal}
                    alt={post.media.coverAlt ?? post.title}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="aspect-[16/7] w-full bg-muted/60" />
              )}

              {/* Conteúdo */}
              <div className="flex flex-1 flex-col p-5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {post.category}
                </p>
                <h3 className="mb-3 line-clamp-2 text-base font-bold leading-snug text-foreground group-hover:text-primary transition-colors">
                  {post.title}
                </h3>
                <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {post.excerpt}
                </p>
                <div className="mt-auto flex items-center justify-between pt-5">
                  <span className="text-xs text-muted-foreground">{post.readingTime}</span>
                  <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
