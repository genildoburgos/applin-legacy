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
    <div className="fixed sm:bottom-8 sm:right-8 bottom-6 right-6 z-50 flex flex-col items-center gap-2">
      {/* Tooltip */}
      <span
        className="
          pointer-events-none
          opacity-0 group-hover:opacity-100
          -translate-y-1 group-hover:translate-y-0
          transition-all duration-200
          whitespace-nowrap
          rounded-lg
          bg-gray-900/90 backdrop-blur-sm
          px-3 py-1.5
          text-xs font-semibold text-white
          shadow-lg
          select-none
        "
        aria-hidden="true"
      >
        Otimizar currículo ✨
      </span>

      {/* Pulsing amber ring */}
      <div className="relative">
        <span className="absolute inset-0 rounded-full bg-amber-400 opacity-40 animate-ping hidden sm:block" />
        <span className="absolute inset-0 rounded-full bg-amber-300 opacity-20 animate-pulse hidden sm:block" />

        <Link
          href={buildCanvasUrl()}
          aria-label="Criar análise — otimizar currículo"
          className="
            group
            relative flex items-center justify-center
            w-12 h-12 sm:w-16 sm:h-16
            rounded-full
            bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500
            text-white
            shadow-md sm:shadow-[0_0_24px_6px_rgba(251,191,36,0.55),0_4px_12px_rgba(0,0,0,0.18)]
            sm:hover:shadow-[0_0_36px_12px_rgba(251,191,36,0.70),0_6px_20px_rgba(0,0,0,0.22)]
            hover:from-amber-300 hover:via-yellow-300 hover:to-amber-400
            hover:scale-105 sm:hover:scale-110
            active:scale-95
            transition-all duration-300 ease-out
            focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2
            border-2 border-amber-300/60
          "
        >
          <Plus className="h-5 w-5 sm:h-7 sm:w-7 stroke-[2.5] sm:group-hover:rotate-90 transition-transform duration-300 drop-shadow-sm" />
        </Link>
      </div>
    </div>
  );
}
