import * as React from "react";

export interface GeminiIconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

export function GeminiIcon({ className = "size-4", ...props }: GeminiIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      data-slot="gemini-icon"
      {...props}
    >
      <path
        d="M12 2C12 7.523 7.523 12 2 12C7.523 12 12 16.477 12 22C12 16.477 16.477 12 22 12C16.477 12 12 7.523 12 2Z"
        fill="url(#gemini-gradient)"
      />
      <defs>
        <linearGradient id="gemini-gradient" x1="2" y1="12" x2="22" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="var(--gemini-blue)" />
          <stop offset="50%" stopColor="var(--gemini-purple)" />
          <stop offset="100%" stopColor="var(--gemini-pink)" />
        </linearGradient>
      </defs>
    </svg>
  );
}
