import Link from "next/link";

interface BlogBreadcrumbProps {
  title: string;
  category: string;
  categoryHref: string;
}

export default function BlogBreadcrumb({ title, category, categoryHref }: BlogBreadcrumbProps) {
  return (
    <nav className="mb-8 text-sm text-muted-foreground" aria-label="Breadcrumb">
      <Link href="/blog" className="hover:text-foreground">
        Blog
      </Link>
      <span className="mx-2">/</span>
      <Link href={categoryHref} className="hover:text-foreground">
        {category}
      </Link>
      <span className="mx-2">/</span>
      <span aria-current="page" className="text-foreground">
        {title}
      </span>
    </nav>
  );
}
