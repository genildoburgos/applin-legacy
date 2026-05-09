import React from 'react';
import { cn } from '@/lib/utils';

export interface LogoProps extends React.SVGProps<SVGSVGElement> {
  variant?: 'applin' | 'curriculos';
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

export function LogoIcon({ className, style, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 40 40"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('size-10', className)}
      style={{ ...style, color: 'var(--logo-mark)' }}
      {...props}
    >
      <LogoPaths />
    </svg>
  );
}

export function Logo({ variant = 'applin', className, ...props }: LogoProps) {
  const isCurriculos = variant === 'curriculos';

  // applin: icon(40) + gap(8) + text(~80) = ~128
  // curriculos: icon(40) + gap(8) + applin(~80) + gap(4) + curriculos(~80) = ~212
  const viewBoxWidth = isCurriculos ? 212 : 128;

  return (
    <svg
      viewBox={`0 0 ${viewBoxWidth} 40`}
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-10 w-auto', className)}
      {...props}
    >
      {/* Icon group */}
      <g transform="translate(0, 0)" style={{ color: 'var(--logo-mark)' }}>
        <LogoPaths />
      </g>
      
      {/* Main brand text */}
      <text
        x="48"
        y="28"
        fill="currentColor"
        fontSize="24"
        fontWeight="700"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        applin
      </text>
      
      {/* Optional sub-brand text */}
      {isCurriculos && (
        <text
          x="124"
          y="28"
          fill="currentColor"
          fontSize="18"
          fontWeight="400"
          style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
          className="opacity-70"
        >
          currículos
        </text>
      )}
    </svg>
  );
}
