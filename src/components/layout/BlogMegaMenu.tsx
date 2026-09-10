"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import type { BlogNavigationSection } from "@/content/blog/navigation";

export default function BlogMegaMenu({ sections }: { sections: readonly BlogNavigationSection[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setOpen(null);
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => { document.removeEventListener("keydown", onKeyDown); document.removeEventListener("pointerdown", onPointerDown); };
  }, []);

  return <div ref={menuRef} className="hidden border-t border-white/10 md:block">
    <nav aria-label="Categorias do blog" className="mx-auto flex h-11 max-w-7xl items-center justify-center gap-1 px-4 sm:px-6 lg:px-8">
      {sections.map((section) => <div key={section.href} className="relative h-full">
        <button type="button" aria-expanded={open === section.label} onClick={() => setOpen(open === section.label ? null : section.label)} className="flex h-full items-center gap-1 rounded px-3 text-[13px] font-medium text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70">
          {section.label}<ChevronDown className={`h-3.5 w-3.5 transition-transform ${open === section.label ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
        {open === section.label && <div role="region" aria-label={section.label} className="absolute left-1/2 top-full z-[60] w-[min(92vw,720px)] -translate-x-1/2 rounded-b-xl border border-border bg-background p-5 text-foreground shadow-2xl">
          <div className="grid gap-5 sm:grid-cols-[180px_1fr]">
            <div className="flex flex-col items-start"><p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">{section.label}</p><Link href={section.href} onClick={() => setOpen(null)} className="mt-5 inline-flex text-sm font-semibold text-primary hover:underline">Ver todos os artigos →</Link></div>
            <div className="grid gap-1 sm:grid-cols-2">{section.topics.map((topic) => <Link key={topic.href} href={topic.href} onClick={() => setOpen(null)} className="rounded-lg px-3 py-2.5 text-sm hover:bg-muted hover:text-primary">{topic.label}</Link>)}</div>
          </div>
        </div>}
      </div>)}
    </nav>
  </div>;
}
