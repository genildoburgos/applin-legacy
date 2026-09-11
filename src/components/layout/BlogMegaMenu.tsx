"use client";

import Link from "next/link";
import type { BlogNavigationSection } from "@/content/blog/navigation";

export default function BlogMegaMenu({ sections, activeHref }: { sections: readonly BlogNavigationSection[]; activeHref: string }) {
  const links = [{ label: "Início", href: "/blog" }, ...sections];
  return <div className="hidden border-t border-white/10 md:block">
    <nav aria-label="Categorias do blog" className="mx-auto flex h-11 max-w-7xl items-center justify-center gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8">
      {links.map((link) => (
        <Link key={link.href} href={link.href} aria-current={activeHref === link.href ? "page" : undefined} className={`flex h-full shrink-0 items-center rounded border-b-2 px-3 text-[13px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${activeHref === link.href ? "border-[var(--cta-bg)] text-white" : "border-transparent text-white/70 hover:bg-white/10 hover:text-white"}`}>
          {link.label}
        </Link>
      ))}
    </nav>
  </div>;
}
