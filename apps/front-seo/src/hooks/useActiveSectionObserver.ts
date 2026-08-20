"use client";

import { useEffect, useState } from "react";

export interface VisibleSection {
  id: string;
  isIntersecting: boolean;
  top: number;
}

export function pickTopmostVisible(sections: readonly VisibleSection[]): string | null {
  return sections
    .filter((section) => section.isIntersecting)
    .toSorted((first, second) => first.top - second.top)[0]?.id ?? null;
}

export function useActiveSectionObserver(
  sectionIds: string[],
  options: { threshold?: number; rootMargin?: string } = {},
): string | null {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const sectionKey = sectionIds.join("|");
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const visible = new Map<string, VisibleSection>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        visible.set(entry.target.id, {
          id: entry.target.id,
          isIntersecting: entry.isIntersecting,
          top: entry.boundingClientRect.top,
        });
      }
      setActiveSection(pickTopmostVisible([...visible.values()]));
    }, { threshold: options.threshold ?? 0.3, rootMargin: options.rootMargin ?? "-80px 0px -40% 0px" });
    sectionIds.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [sectionKey, options.rootMargin, options.threshold, sectionIds]);
  return activeSection;
}
