import type { BlogSource } from "@/lib/seo/blog";

interface BlogArticleSourcesProps {
  sources?: readonly BlogSource[];
}

export default function BlogArticleSources({ sources }: BlogArticleSourcesProps) {
  if (!sources || sources.length === 0) {
    return null;
  }

  return (
    <section className="mt-12" aria-labelledby="blog-sources-title">
      <h2 id="blog-sources-title" className="text-2xl font-bold text-foreground">
        Fontes consultadas
      </h2>
      <ul className="mt-4 space-y-3 text-muted-foreground">
        {sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary hover:text-primary/80">
              {source.title}
            </a>
            {source.publisher && <span> — {source.publisher}</span>}
            {source.accessedAt && (
              <span>
                {" "}(acesso em <time dateTime={source.accessedAt}>{source.accessedAt}</time>)
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
