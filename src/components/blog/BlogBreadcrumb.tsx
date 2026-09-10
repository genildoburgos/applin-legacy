import Link from "next/link";

interface BlogBreadcrumbProps {
  title: string;
  category: string;
  categoryHref: string;
}

export default function BlogBreadcrumb({ title, category, categoryHref }: BlogBreadcrumbProps) {
  return (
    <nav className="mb-8 text-sm text-muted-foreground" aria-label="Breadcrumb">
      <Link href="/blog" className="blog-link">
        Blog
      </Link>
      <span className="mx-2">/</span>
      <Link href={categoryHref} className="blog-link">
        {category}
      </Link>
      <span className="mx-2">/</span>
      <span aria-current="page" className="text-foreground">
        {title}
      </span>
    </nav>
  );
}
