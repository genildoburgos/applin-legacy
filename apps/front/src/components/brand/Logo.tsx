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

export function LogoIcon({ className, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 40 40"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('size-10', className)}
      {...props}
    >
      <LogoPaths />
    </svg>
  );
}

export function Logo({ variant = 'applin', className, ...props }: LogoProps) {
  const isCurriculos = variant === 'curriculos';
  
  // Adjusted viewBox widths to include the BETA badge
  // applin: icon(40) + gap(8) + text(~80) + gap(8) + beta(~36) = ~172
  // curriculos: icon(40) + gap(8) + applin(~80) + gap(4) + curriculos(~80) + gap(8) + beta(~36) = ~256
  const viewBoxWidth = isCurriculos ? 256 : 172;

  return (
    <svg
      viewBox={`0 0 ${viewBoxWidth} 40`}
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-10 w-auto', className)}
      {...props}
    >
      {/* Icon group - positioned at the start */}
      <g transform="translate(0, 0)">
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
          x="125"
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

      {/* Beta Tag */}
      <g transform={`translate(${isCurriculos ? 216 : 132}, 10)`}>
        <rect width="36" height="16" rx="4" fill="currentColor" className="opacity-10" />
        <text
          x="18"
          y="12"
          textAnchor="middle"
          dominantBaseline="middle"
          fill="currentColor"
          fontSize="9"
          fontWeight="800"
          className="opacity-80"
          style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
        >
          BETA
        </text>
      </g>
    </svg>
  );
}
