"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import EditorialFooter from "@/components/editorial/EditorialFooter";
import EditorialHeader from "@/components/editorial/EditorialHeader";

export default function PortugueseRouteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isEditorialPage = pathname === "/blog" || pathname.startsWith("/blog/");
  // Landing pages own their complete shell (header + footer). Keeping the
  // institutional home here prevents the editorial shell from being nested
  // around it and rendering two headers/footers on `/`.
  const isStandaloneLandingPage = pathname === "/" || pathname === "/landing-page" || pathname === "/coursespace" || pathname === "/curriculo-com-ia-alt";

  // Editorial routes already render their shell in `(editorial)/layout.tsx`.
  if (isStandaloneLandingPage || isEditorialPage) return <>{children}</>;

  return (
    <div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]">
      <EditorialHeader />
      <main className="flex-1">{children}</main>
      <EditorialFooter />
    </div>
  );
}
