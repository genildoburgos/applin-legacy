import Link from "next/link";
import type { ReactNode } from "react";
import { getBlogPostUrlByArticleId } from "@/lib/seo/blog";

type BlogInlineLinkProps = {
  articleId: string;
  href?: never;
  children: ReactNode;
} | {
  articleId?: never;
  href: `/${string}`;
  children: ReactNode;
};

interface BlogExampleBoxProps {
  title: string;
  children: ReactNode;
}

interface BlogChecklistProps {
  items: readonly ReactNode[];
}

interface BlogComparisonRow {
  label: string;
  recommended: ReactNode;
  avoid: ReactNode;
}

interface BlogComparisonTableProps {
  rows: readonly BlogComparisonRow[];
}

export function BlogInlineLink(props: BlogInlineLinkProps) {
  const href = props.articleId ? getBlogPostUrlByArticleId(props.articleId) : props.href;
  if (!href) {
    throw new Error(`Link interno de artigo não resolvido: ${props.articleId ?? "sem destino"}`);
  }

  return (
    <Link href={href} className="blog-link font-semibold">
      {props.children}
    </Link>
  );
}

export function BlogExampleBox({ title, children }: BlogExampleBoxProps) {
  return (
    <section className="my-8 border-l-2 border-border pl-5">
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <div className="mt-3 space-y-3 text-base leading-8 text-muted-foreground">{children}</div>
    </section>
  );
}

export function BlogChecklist({ items }: BlogChecklistProps) {
  return (
    <ul className="my-6 list-disc space-y-2 pl-6 text-base leading-8 text-muted-foreground">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

export function BlogComparisonTable({ rows }: BlogComparisonTableProps) {
  return (
    <div className="my-8 border-y border-border">
      {/* Desktop: traditional table */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm leading-6">
          <thead className="text-foreground">
            <tr className="border-b border-border">
              <th className="py-3 pr-5 font-semibold">Critério</th>
              <th className="px-5 py-3 font-semibold">Recomendado</th>
              <th className="py-3 pl-5 font-semibold">Evitar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70 text-muted-foreground">
            {rows.map((row) => (
              <tr key={row.label} className="align-top">
                <td className="py-4 pr-5 font-medium text-foreground">{row.label}</td>
                <td className="px-5 py-4">{row.recommended}</td>
                <td className="py-4 pl-5">{row.avoid}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked definition list */}
      <div className="sm:hidden divide-y divide-border/70">
        {rows.map((row) => (
          <div key={row.label} className="py-4 space-y-2">
            <div className="text-sm font-semibold text-foreground">{row.label}</div>
            <dl className="space-y-1.5 text-sm leading-6 text-muted-foreground">
              <div>
                <dt className="inline font-medium text-foreground">Recomendado: </dt>
                <dd className="inline">{row.recommended}</dd>
              </div>
              <div>
                <dt className="inline font-medium text-foreground">Evitar: </dt>
                <dd className="inline">{row.avoid}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
