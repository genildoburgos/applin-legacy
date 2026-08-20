import Image from "next/image";
import Link from "next/link";
import type { BlogRegistryPost } from "@/content/blog/registry";

export default function HeroFeatureSection({ featured }: { featured: BlogRegistryPost | null }) {
  if (!featured) return null;
  return <article className="overflow-hidden rounded-[var(--editorial-radius)] border border-[var(--editorial-border)] bg-[var(--editorial-surface)]">
    {featured.media?.coverHorizontal && <Image priority src={featured.media.coverHorizontal} alt={featured.media.coverAlt || featured.title} width={1200} height={630} className="aspect-[40/21] w-full object-cover" sizes="(min-width: 1024px) 66vw, 100vw" />}
    <div className="p-5 sm:p-7"><p className="font-bold text-neutral-700">{featured.category}</p><h1 className="mt-2 text-3xl font-black leading-tight sm:text-4xl"><Link href={`/blog/${featured.slug}`} className="hover:underline">{featured.title}</Link></h1><p className="mt-4 max-w-3xl leading-7 text-neutral-700">{featured.excerpt}</p></div>
  </article>;
}
