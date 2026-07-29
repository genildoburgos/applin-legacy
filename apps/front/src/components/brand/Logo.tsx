'use client';

import React, { useId } from 'react';
import { cn } from '@/lib/utils';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import type { RouteUiLanguage } from '@/lib/seo/route-locale';

export interface LogoProps extends React.SVGProps<SVGSVGElement> {
  variant?: 'applin' | 'curriculos' | 'carreira';
  locale?: RouteUiLanguage;
}

/**
 * Reusable paths for the Applin logo icon (document with lines and checkmark).
 */
const LogoPaths = () => (
  <g stroke="currentColor" strokeWidth="2.5" fill="none">
    <path
      d="M24 2H8C6.89543 2 6 2.89543 6 4V36C6 37.1046 6.89543 38 8 38H32C33.1046 38 34 37.1046 34 36V12L24 2Z"
      strokeLinejoin="round"
    />
    <path
      d="M24 2V12H34"
      strokeLinejoin="round"
    />
    <path
      d="M14 18H26"
      strokeLinecap="round"
    />
    <path
      d="M14 24H26"
      strokeLinecap="round"
    />
    <path
      d="M14 30H20"
      strokeLinecap="round"
    />
    <path
      d="M28 30L30 32L34 28"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

const LogoBadge = () => {
  const id = useId();
  const gradientId = `applinLogoBadgeGradient-${id.replace(/:/g, '')}`;

  return (
    <g>
      <defs>
        <linearGradient id={gradientId} x1="3" y1="3" x2="37" y2="37" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f2b705" />
          <stop offset="1" stopColor="#d99a00" />
        </linearGradient>
      </defs>
      <rect x="2.5" y="2.5" width="35" height="35" rx="9" fill={`url(#${gradientId})`} />
      <rect x="2.5" y="2.5" width="35" height="35" rx="9" fill="none" stroke="rgba(17, 38, 64, 0.18)" strokeWidth="1" />
      <g style={{ color: '#112640' }}>
        <g transform="translate(5.6, 5.6) scale(0.72)">
          <LogoPaths />
        </g>
      </g>
    </g>
  );
};

export function LogoIcon({ className, style, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 40 40"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('size-10', className)}
      style={style}
      {...props}
    >
      <LogoBadge />
    </svg>
  );
}

export function Logo({ variant = 'applin', locale, className, ...props }: LogoProps) {
  const isCurriculos = variant === 'curriculos';
  const isCarreira = variant === 'carreira';
  const showSubText = isCurriculos || isCarreira;
  const { t: safeT, i18n } = useSafeTranslation();
  const t = (key: string) => (locale ? i18n.getFixedT(locale)(key, { defaultValue: safeT(key) }) : safeT(key));

  // curriculos/carreira: icon(40) + gap(12) + applin(~80) + gap(4) + "carreira com IA" (~150) = ~266 (increased to 280 for safety margin)
  const viewBoxWidth = showSubText ? 280 : 132;

  return (
    <svg
      viewBox={`0 0 ${viewBoxWidth} 40`}
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-10 w-auto', className)}
      {...props}
    >
      {/* Icon group */}
      <g transform="translate(1, 1) scale(0.95)">
        <LogoBadge />
      </g>

      {/* Main brand text */}
      <text
        x="52"
        y="28"
        fill="currentColor"
        fontSize="24"
        fontWeight="700"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        applin
      </text>

      {/* Optional sub-brand text — suppressHydrationWarning prevents mismatch
          when the client language (from localStorage) differs from the SSR default (pt). */}
      {showSubText && (
        <text
          x="128"
          y="28"
          fill="currentColor"
          fontSize="18"
          fontWeight="400"
          style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
          className="opacity-70"
          suppressHydrationWarning
        >
          {isCarreira
            ? (locale === 'en' ? 'careers with AI' : locale === 'es' ? 'carreras con IA' : 'carreira com IA')
            : t("header.logoSub")}
        </text>
      )}
    </svg>
  );
}
