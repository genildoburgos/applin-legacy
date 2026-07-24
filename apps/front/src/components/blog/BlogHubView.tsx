"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search, X, Sparkles } from "lucide-react";
import type { BlogPost } from "@/lib/seo/blog";
import { formatBlogDate } from "@/lib/seo/date";

interface BlogHubViewProps {
  posts: readonly BlogPost[];
}

export default function BlogHubView({ posts }: BlogHubViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Extract unique categories
  const categories = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [posts]);

  // Filter posts
  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      const matchesCategory = selectedCategory === "all" || post.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.description.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q);

      return matchesCategory && matchesQuery;
    });
  }, [posts, selectedCategory, searchQuery]);

  const featuredPost = filteredPosts[0];
  const secondaryPosts = filteredPosts.slice(1);

  return (
    <div className="flex flex-col gap-10">
      {/* Search and Category Filter Bar */}
      <div className="flex flex-col gap-4 border-b border-border/60 pb-8 md:flex-row md:items-center md:justify-between">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              selectedCategory === "all"
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            Todos os guias ({posts.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === cat
                  ? "bg-primary text-primary-foreground"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar guias por tema..."
            className="w-full rounded-full border border-border bg-card py-2 pl-9 pr-9 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Limpar busca"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {filteredPosts.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-8 text-center text-muted-foreground">
          <p className="text-base">Nenhum guia encontrado para os filtros selecionados.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
            }}
            className="mt-4 inline-flex items-center text-xs font-semibold text-primary hover:underline"
          >
            Limpar busca e filtros
          </button>
        </div>
      ) : (
        <>
          {/* Featured Hero Article */}
          {featuredPost && (
            <article className="group relative overflow-hidden rounded-3xl border border-border bg-card p-6 md:p-8 transition-all hover:border-primary/40 hover:shadow-md">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="flex-1 space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
                      Destaque Editorial
                    </span>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                      {featuredPost.category}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      {featuredPost.readingTime}
                    </span>
                  </div>

                  <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                    <Link href={`/blog/${featuredPost.slug}`} className="transition-colors group-hover:text-primary">
                      {featuredPost.title}
                    </Link>
                  </h2>

                  <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
                    {featuredPost.excerpt}
                  </p>

                  <div className="flex items-center justify-between pt-2">
                    <div className="text-xs text-muted-foreground">
                      Por <span className="font-semibold text-foreground">{featuredPost.authorName}</span> ·{" "}
                      <time dateTime={featuredPost.updatedAt}>
                        {formatBlogDate(featuredPost.updatedAt, featuredPost.locale)}
                      </time>
                    </div>

                    <Link
                      href={`/blog/${featuredPost.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-primary transition-all group-hover:gap-2"
                      aria-label={`Ler guia completo: ${featuredPost.title}`}
                    >
                      <span>Ler guia completo</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* Secondary Posts Grid */}
          {secondaryPosts.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {secondaryPosts.map((post) => (
                <article
                  key={post.slug}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span className="rounded-md bg-muted px-2 py-0.5 font-medium text-foreground">
                        {post.category}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {post.readingTime}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold leading-snug text-foreground">
                      <Link href={`/blog/${post.slug}`} className="transition-colors group-hover:text-primary">
                        {post.title}
                      </Link>
                    </h3>

                    <p className="text-xs leading-relaxed text-muted-foreground line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-border/50 pt-4 text-xs">
                    <span className="text-muted-foreground">
                      <time dateTime={post.updatedAt}>{formatBlogDate(post.updatedAt, post.locale)}</time>
                    </span>

                    <Link
                      href={`/blog/${post.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-primary transition-all group-hover:gap-1.5"
                      aria-label={`Ler guia completo: ${post.title}`}
                    >
                      <span>Ler guia</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* PLG CTA Banner */}
          <section className="mt-4 rounded-3xl border border-border bg-card p-8 shadow-sm">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary">
                  <Sparkles className="h-4 w-4" />
                  <span>Ferramenta Gratuita de Análise</span>
                </div>
                <h3 className="text-xl font-bold text-foreground">
                  Quer testar a compatibilidade do seu currículo contra uma vaga real?
                </h3>
                <p className="text-sm text-muted-foreground">
                  O Applin extrai a estrutura do seu currículo, avalia o alinhamento de palavras-chave ATS e sugere melhorias diretas.
                </p>
              </div>

              <Link
                href="/canvas"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-xs font-bold text-primary-foreground transition hover:bg-primary/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span>Analisar currículo grátis</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
