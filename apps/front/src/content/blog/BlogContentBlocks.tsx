import Link from "next/link";
import type { ReactNode } from "react";

interface BlogInlineLinkProps {
  href: `/${string}`;
  children: ReactNode;
}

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

export function BlogInlineLink({ href, children }: BlogInlineLinkProps) {
  return (
    <Link href={href} className="font-semibold text-primary underline underline-offset-4 hover:text-primary/80">
      {children}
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
      {/* Desktop: traditional table layout */}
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

      {/* Mobile: stacked card layout */}
      <div className="sm:hidden divide-y divide-border/70">
        {rows.map((row) => (
          <div key={row.label} className="py-4 space-y-3">
            <div className="text-sm font-semibold text-foreground">{row.label}</div>
            <div className="grid grid-cols-1 gap-2">
              <div className="rounded-md bg-success-bg/30 border border-success/20 px-3 py-2.5">
                <span className="block text-[0.65rem] font-bold uppercase tracking-wider text-success mb-1">
                  Recomendado
                </span>
                <span className="text-sm leading-6 text-muted-foreground">{row.recommended}</span>
              </div>
              <div className="rounded-md bg-destructive/5 border border-destructive/20 px-3 py-2.5">
                <span className="block text-[0.65rem] font-bold uppercase tracking-wider text-destructive mb-1">
                  Evitar
                </span>
                <span className="text-sm leading-6 text-muted-foreground">{row.avoid}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
