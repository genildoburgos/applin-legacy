import Link from "next/link";
import { getBlogTopicUrl } from "@/lib/seo/blog";

export default function BlogTopicTags({ tags }: { tags: readonly string[] }) {
  if (tags.length === 0) return null;

  return (
    <section className="border-t border-border pt-8" aria-labelledby="blog-topics-title">
      <h2 id="blog-topics-title" className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        Tópicos relacionados
      </h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <Link key={tag} href={getBlogTopicUrl(tag)} className="rounded-full border border-border bg-muted/30 px-3 py-1.5 text-sm text-muted-foreground transition hover:border-primary/40 hover:text-primary">
            {tag}
          </Link>
        ))}
      </div>
    </section>
  );
}
