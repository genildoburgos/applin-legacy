"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useUtmParams } from "@/hooks/useUtmParams";
import { Plus } from "lucide-react";

export function FloatingCanvasButton() {
  const pathname = usePathname();
  const { buildCanvasUrl } = useUtmParams();

  const hiddenPaths = ["/canvas", "/admin", "/pedido", "/dashboard"];
  const isHidden = hiddenPaths.some((p) => pathname?.startsWith(p));

  if (isHidden) return null;

  return (
    <div className="fixed bottom-8 right-8 z-50">
      <Link
        href={buildCanvasUrl()}
        aria-label="Criar análise"
        className="
          group
          flex items-center justify-center
          w-16 h-16
          rounded-full
          bg-white/70 backdrop-blur-sm
          border border-black/10
          text-neutral-400
          shadow-sm
          hover:bg-brand hover:text-white hover:border-brand/0 hover:shadow-lg hover:shadow-brand/25
          hover:scale-110
          active:scale-95
          transition-all duration-300 ease-out
          focus:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2
        "
      >
        <Plus className="h-6 w-6 stroke-[2] group-hover:rotate-90 transition-transform duration-300" />
      </Link>
    </div>
  );
}
