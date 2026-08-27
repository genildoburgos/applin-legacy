"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import EditorialFooter from "@/components/editorial/EditorialFooter";
import EditorialHeader from "@/components/editorial/EditorialHeader";

export default function PortugueseRouteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isStandaloneLandingPage = pathname === "/landing-page" || pathname === "/coursespace" || pathname === "/curriculo-com-ia-alt";

  if (isStandaloneLandingPage) return <>{children}</>;

  return (
    <div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]">
      <EditorialHeader />
      <main className="flex-1">{children}</main>
      <EditorialFooter />
    </div>
  );
}
