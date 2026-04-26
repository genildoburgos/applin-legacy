"use client";

import Image from "next/image";

export default function SocialProofBar() {
  return (
    <div className="relative z-10 border-y border-border bg-muted/30 py-10">
      <div className="container mx-auto flex max-w-7xl flex-col items-center justify-center gap-10 px-4 sm:px-6 md:flex-row md:gap-16 lg:px-8">
        <p className="whitespace-nowrap text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Currículos adaptados para candidaturas mais direcionadas
        </p>
        <div className="flex flex-wrap items-center justify-center gap-8 opacity-60 transition-opacity duration-300 hover:opacity-100 md:gap-14">
          <div className="relative h-6 w-20 flex-shrink-0">
            <Image src="/Empresas/logo-novo-gupy.svg" alt="Gupy" fill className="object-contain" />
          </div>
          <div className="relative h-6 w-24 flex-shrink-0">
            <Image src="/Empresas/Indeed_logo.svg.png" alt="Indeed" fill className="object-contain" />
          </div>
          <span className="flex items-center gap-1.5 text-lg font-semibold tracking-tight text-muted-foreground">
            in <span className="text-base font-semibold text-foreground">LinkedIn</span>
          </span>
          <span className="flex items-center gap-1.5 text-lg font-semibold tracking-tight text-muted-foreground">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
              <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
            <span className="text-foreground">GitHub</span>
          </span>
          <span className="flex items-center gap-1.5 text-lg font-semibold tracking-tight text-muted-foreground">
            <span className="font-semibold text-foreground">glassdoor</span>
          </span>
        </div>
      </div>
    </div>
  );
}
