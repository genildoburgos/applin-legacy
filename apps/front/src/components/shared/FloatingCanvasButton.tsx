"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useUtmParams } from "@/hooks/useUtmParams";
import { Plus } from "lucide-react";
import { useTranslation } from "react-i18next";

export function FloatingCanvasButton() {
  const pathname = usePathname();
  const { buildCanvasUrl } = useUtmParams();
  const { t } = useTranslation();

  const hiddenPaths = ["/canvas", "/admin", "/pedido", "/dashboard"];
  const isHidden = hiddenPaths.some((p) => pathname?.startsWith(p));

  if (isHidden) return null;

  return (
    <>
      {/* Desktop/Tablet version: floating circular button */}
      <div className="fixed sm:bottom-8 sm:right-8 z-50 hidden sm:flex flex-col items-center gap-2">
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
          {t('floatingButton.tooltip', { defaultValue: 'Otimizar currículo ✨' })}
        </span>

        {/* Pulsing amber ring */}
        <div className="relative">
          <span className="absolute inset-0 rounded-full bg-amber-400 opacity-40 animate-ping" />
          <span className="absolute inset-0 rounded-full bg-amber-300 opacity-20 animate-pulse" />

          <Link
            href={buildCanvasUrl()}
            aria-label="Criar análise — otimizar currículo"
            className="
              group
              relative flex items-center justify-center
              w-16 h-16
              rounded-full
              bg-gradient-to-br from-amber-400 via-yellow-400 to-amber-500
              text-white
              shadow-[0_0_24px_6px_rgba(251,191,36,0.55),0_4px_12px_rgba(0,0,0,0.18)]
              hover:shadow-[0_0_36px_12px_rgba(251,191,36,0.70),0_6px_20px_rgba(0,0,0,0.22)]
              hover:from-amber-300 hover:via-yellow-300 hover:to-amber-400
              hover:scale-110
              active:scale-95
              transition-all duration-300 ease-out
              focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2
              border-2 border-amber-300/60
            "
          >
            <Plus className="h-7 w-7 stroke-[2.5] group-hover:rotate-90 transition-transform duration-300 drop-shadow-sm" />
          </Link>
        </div>
      </div>

      {/* Mobile version: fixed bottom CTA bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 bg-white/95 px-4 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 shadow-[0_-2px_12px_rgba(0,0,0,0.08)] backdrop-blur-md sm:hidden">
        <Link
          href={buildCanvasUrl()}
          aria-label={t('floatingButton.optimizeResume', { defaultValue: 'Otimizar currículo gratuitamente' })}
          className="
            flex items-center justify-center gap-2
            w-full h-12
            rounded-xl
            bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500
            text-gray-900 font-bold text-sm
            shadow-lg shadow-amber-400/30
            active:scale-[0.98]
            transition-all duration-200
            focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2
          "
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          {t('floatingButton.optimizeResumeMobile', { defaultValue: 'Otimizar currículo ✨' })}
        </Link>
      </div>
    </>
  );
}

