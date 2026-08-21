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
  const horizontal = orientation === "horizontal";

  return <nav aria-label="Navegação editorial">
    <ul className={horizontal ? "flex min-w-max items-center gap-2 sm:gap-5" : "flex flex-col gap-1"}>
      {items.map((item) => {
        const active = item.anchor ? activeSection === item.anchor : pathname === "/" && activeSection === null;
        return <li key={item.href}>
          <Link
            href={resolveEditorialNavHref(item.href, pathname)}
            onClick={onItemClick}
            aria-current={active ? "location" : undefined}
            className={`block whitespace-nowrap px-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 ${horizontal ? "border-b-2 py-2.5" : "rounded-sm py-2 hover:bg-[var(--editorial-hover-bg)]"} ${horizontal && active ? "border-[var(--editorial-nav-active-border)]" : horizontal ? "border-transparent hover:border-[var(--editorial-nav-hover-border)]" : ""}`}
          >{item.label}</Link>
        </li>;
      })}
    </ul>
  </nav>;
}
