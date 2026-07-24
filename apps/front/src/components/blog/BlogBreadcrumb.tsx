import Link from "next/link";

interface BlogBreadcrumbProps {
  title: string;
}

export default function BlogBreadcrumb({ title }: BlogBreadcrumbProps) {
  return (
    <nav className="mb-8 text-sm text-muted-foreground" aria-label="Breadcrumb">
      <Link href="/" className="hover:text-foreground">
        Início
      </Link>
      <span className="mx-2">/</span>
      <Link href="/blog" className="hover:text-foreground">
        Blog
      </Link>
      <span className="mx-2">/</span>
      <span aria-current="page" className="text-foreground">
        {title}
      </span>
    </nav>
  );
}
