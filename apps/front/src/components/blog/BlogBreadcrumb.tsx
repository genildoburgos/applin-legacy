import Link from "next/link";
import type { BlogLocale } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getBlogHubPath } from "@/lib/seo/blog";

interface BlogBreadcrumbProps {
  title: string;
  locale: BlogLocale;
}

export default function BlogBreadcrumb({ title, locale }: BlogBreadcrumbProps) {
  const labels = BLOG_LOCALE_HUB_LABELS[locale];

  return (
    <nav className="mb-8 text-sm text-muted-foreground" aria-label="Breadcrumb">
      <Link href="/" className="hover:text-foreground">
        {labels.home}
      </Link>
      <span className="mx-2">/</span>
      <Link href={getBlogHubPath(locale)} className="hover:text-foreground">
        Blog
      </Link>
      <span className="mx-2">/</span>
      <span aria-current="page" className="text-foreground">
        {title}
      </span>
    </nav>
  );
}
