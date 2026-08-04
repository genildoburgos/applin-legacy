"use client";

import { useEffect, useState } from "react";
import { List, ChevronDown } from "lucide-react";

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface BlogTableOfContentsProps {
  items?: TocItem[];
  /** When true, TOC is collapsible (used for mobile inline placement) */
  collapsible?: boolean;
}

export default function BlogTableOfContents({ items, collapsible = false }: BlogTableOfContentsProps) {
  const [headings, setHeadings] = useState<TocItem[]>(items || []);
  const [activeId, setActiveId] = useState<string>("");
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      if (items && items.length > 0) {
        setHeadings(items);
        return;
      }

      // Auto-detect h2 headings in article if not explicitly passed
      const elements = Array.from(document.querySelectorAll("article h2, article h3"));
      const detected: TocItem[] = elements.map((el, idx) => {
        if (!el.id) {
          el.id = `heading-${idx}`;
        }
        return {
          id: el.id,
          text: el.textContent || "",
          level: el.tagName.toLowerCase() === "h2" ? 2 : 3,
        };
      });

      setHeadings(detected);
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [items]);

  useEffect(() => {
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-80px 0px -60% 0px", threshold: 0.1 }
    );

    headings.forEach((heading) => {
      const el = document.getElementById(heading.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  const tocList = (
    <ul className="mt-3 space-y-1 text-sm">
      {headings.map((item) => (
        <li
          key={item.id}
          style={{ paddingLeft: item.level === 3 ? "0.75rem" : "0" }}
        >
          <a
            href={`#${item.id}`}
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById(item.id);
              if (el) {
                const yOffset = -90;
                const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
                window.scrollTo({ top: y, behavior: "smooth" });
                setActiveId(item.id);
                if (collapsible) setIsExpanded(false);
              }
            }}
            className={`block py-1 text-xs leading-5 md:text-sm ${
              activeId === item.id
                ? "font-semibold text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.text}
          </a>
        </li>
      ))}
    </ul>
  );

  if (collapsible) {
    return (
      <nav className="border border-border rounded-lg bg-muted/30" aria-label="Índice do artigo">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="flex w-full items-center justify-between gap-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
          aria-expanded={isExpanded}
        >
          <span className="flex items-center gap-2">
            <List className="h-4 w-4" />
            <span>Neste artigo</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
          />
        </button>
        {isExpanded && (
          <div className="px-4 pb-4 max-h-[50vh] overflow-y-auto">
            {tocList}
          </div>
        )}
      </nav>
    );
  }

  return (
    <nav className="border-t border-border pt-5" aria-label="Índice do artigo">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <List className="h-4 w-4" />
        <span>Neste artigo</span>
      </div>
      {tocList}
    </nav>
  );
}
