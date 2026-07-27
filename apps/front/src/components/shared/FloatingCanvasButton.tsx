"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useUtmParams } from "@/hooks/useUtmParams";
import { Plus } from "lucide-react";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import type { RouteUiLanguage } from "@/lib/seo/route-locale";

export function FloatingCanvasButton() {
  const pathname = usePathname();
  const { buildCanvasUrl } = useUtmParams();
  const { t: safeT, i18n } = useSafeTranslation();
  const routeLocale: RouteUiLanguage = pathname?.startsWith("/en") ? "en" : pathname?.startsWith("/es") ? "es" : "pt";
  const t = (key: string, defaultValue: string) => i18n.getFixedT(routeLocale)(key, { defaultValue: safeT(key, { defaultValue }) });

  const hiddenPaths = ["/canvas", "/admin", "/pedido", "/dashboard"];
  const isHidden = hiddenPaths.some((p) => pathname?.startsWith(p));

  if (isHidden) return null;

  return (
    <div className="group fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50 flex flex-col items-center gap-2">
      {/* Tooltip (hidden on touch devices) */}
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
          shadow-md
          select-none
          hidden sm:block
        "
        aria-hidden="true"
        suppressHydrationWarning
      >
        {t('floatingButton.tooltip', 'Otimizar currículo')}
      </span>

      <Link
        href={buildCanvasUrl()}
        aria-label={t('floatingButton.optimizeResume', 'Criar análise - otimizar currículo')}
        className="
          relative flex items-center justify-center
          w-12 h-12 sm:w-14 sm:h-14
          rounded-full
          bg-gradient-to-br from-amber-400 to-amber-500
          text-white
          shadow-md hover:shadow-lg
          hover:scale-105 active:scale-95
          transition-all duration-200 ease-out
          focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2
          border border-amber-300/40
        "
      >
        <Plus className="h-6 w-6 sm:h-7 sm:w-7 stroke-[2.5] group-hover:rotate-90 transition-transform duration-300 drop-shadow-sm" />
      </Link>
    </div>
  );
}
