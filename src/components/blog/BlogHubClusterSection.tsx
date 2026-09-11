import type { BlogPost } from "@/lib/seo/blog";
import BlogArchiveGrid from "./BlogArchiveGrid";

interface BlogHubClusterSectionProps {
  id: string;
  title: string;
  description: string;
  posts: readonly BlogPost[];
}

export default function BlogHubClusterSection({ id, title, description, posts }: BlogHubClusterSectionProps) {
  if (!posts.length) return null;
  return (
    <section className="border-t border-border pt-10" aria-labelledby={`${id}-title`}>
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">Tema</p>
        <h2 id={`${id}-title`} className="mt-2 text-2xl font-bold tracking-tight text-foreground">{title}</h2>
        <p className="mt-2 text-base leading-7 text-muted-foreground">{description}</p>
      </div>
      <div className="mt-6"><BlogArchiveGrid posts={posts} /></div>
    </section>
  );
}
