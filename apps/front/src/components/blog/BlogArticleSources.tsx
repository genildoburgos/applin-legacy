import type { BlogSource } from "@/lib/seo/blog";

interface BlogArticleSourcesProps {
  sources?: readonly BlogSource[];
}

export default function BlogArticleSources({ sources }: BlogArticleSourcesProps) {
  if (!sources || sources.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-border pt-8" aria-labelledby="blog-sources-title">
      <h2 id="blog-sources-title" className="text-2xl font-semibold text-foreground">
        Fontes consultadas
      </h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
        {sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-medium text-primary underline underline-offset-4 hover:text-primary/80">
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
