"use client";

import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useUtmParams } from "@/hooks/useUtmParams";
import { Sparkles } from "lucide-react";

export function FloatingCanvasButton() {
  const pathname = usePathname();
  const { buildCanvasUrl } = useUtmParams();

  const hiddenPaths = ["/canvas", "/admin", "/pedido", "/dashboard"];
  // Check if current pathname starts with any of the hidden paths
  const isHidden = hiddenPaths.some((p) => pathname?.startsWith(p));

  if (isHidden) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <Button
        asChild
        size="lg"
        className="rounded-full shadow-lg shadow-brand/25 transition-transform hover:scale-105 active:scale-95 px-4 md:px-6 h-12 font-semibold"
        variant="brand"
      >
        <Link href={buildCanvasUrl()}>
          {/* Desktop Text */}
          <span className="hidden md:inline mr-1">Nota do Currículo 🔍</span>
          {/* Mobile Icon */}
          <Sparkles className="h-5 w-5 md:hidden" />
        </Link>
      </Button>
    </div>
  );
}
