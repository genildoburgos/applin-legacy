"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "./editorial-nav-config";
import { resolveEditorialNavHref } from "@/lib/editorial/resolveNavHref";

interface EditorialNavProps {
  items: NavItem[];
  activeSection: string | null;
  orientation: "horizontal" | "vertical";
  onItemClick?: () => void;
}

export default function EditorialNav({ items, activeSection, orientation, onItemClick }: EditorialNavProps) {
  const pathname = usePathname();
  return <nav aria-label="Navegação editorial">
    <ul className={orientation === "horizontal" ? "flex items-center gap-5" : "flex flex-col gap-1"}>
      {items.map((item) => {
        const active = item.anchor ? activeSection === item.anchor : pathname === "/" && activeSection === null;
        return <li key={item.href}>
          <Link
            href={resolveEditorialNavHref(item.href, pathname)}
            onClick={onItemClick}
            aria-current={active ? "location" : undefined}
            className={`block rounded-sm px-2 py-2 text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 ${active ? "underline" : ""}`}
          >{item.label}</Link>
        </li>;
      })}
    </ul>
  </nav>;
}
