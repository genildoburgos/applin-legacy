"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { socialProofContent } from "./config";

const companyStyles: Record<string, string> = {
  Google: "text-lg font-normal tracking-tight",
  LinkedIn: "text-lg font-bold tracking-tight",
  Nubank: "text-lg font-extrabold tracking-tighter",
  iFood: "text-lg font-bold tracking-tight",
  "Mercado Livre": "text-base font-bold tracking-tight",
  Ita\u00fa: "text-xl font-extrabold tracking-tighter italic",
  Ambev: "text-lg font-black tracking-tight uppercase",
  Accenture: "text-base font-semibold tracking-tight",
  Microsoft: "text-lg font-semibold tracking-tight",
  Amazon: "text-lg font-black tracking-tight",
  Meta: "text-lg font-semibold tracking-tight",
  Spotify: "text-lg font-bold tracking-tight",
  VTEX: "text-lg font-black tracking-tight",
  Stone: "text-lg font-extrabold tracking-tight",
  PicPay: "text-lg font-bold tracking-tight",
  "XP Inc.": "text-base font-extrabold tracking-tight",
};

function SocialProofMarquee({ companies }: { companies: string[] }) {
  const x = useMotionValue(0);
  const speed = 30;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const baseTrackRef = useRef<HTMLDivElement | null>(null);
  const isPausedRef = useRef(false);
  const [loopWidth, setLoopWidth] = useState(0);
  const [repeatCount, setRepeatCount] = useState(2);

  useEffect(() => {
    const container = containerRef.current;
    const baseTrack = baseTrackRef.current;
    if (!container || !baseTrack) return;

    const updateMetrics = () => {
      const baseWidth = baseTrack.scrollWidth;
      if (baseWidth === 0) return;

      setLoopWidth(baseWidth);

      const minCopies = Math.ceil((container.clientWidth * 2) / baseWidth);
      setRepeatCount(Math.max(2, minCopies + 1));
    };

    updateMetrics();

    const resizeObserver = new ResizeObserver(updateMetrics);
    resizeObserver.observe(container);
    resizeObserver.observe(baseTrack);

    return () => resizeObserver.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    if (loopWidth === 0 || isPausedRef.current) return;

    const distance = (speed * delta) / 1000;
    const current = x.get();
    let next = current - distance;

    if (Math.abs(next) >= loopWidth) {
      next += loopWidth;
    }

    x.set(next);
  });

  const renderedGroups = Array.from({ length: repeatCount });

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden py-2"
      onMouseEnter={() => {
        isPausedRef.current = true;
      }}
      onMouseLeave={() => {
        isPausedRef.current = false;
      }}
      onFocusCapture={() => {
        isPausedRef.current = true;
      }}
      onBlurCapture={() => {
        isPausedRef.current = false;
      }}
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-amber-400 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-amber-400 to-transparent" />

      <div
        ref={baseTrackRef}
        className="pointer-events-none absolute -z-10 flex w-max items-center gap-8 px-2 opacity-0 md:gap-12"
        aria-hidden="true"
      >
        {companies.map((company) => (
          <span
            key={`measure-${company}`}
            className={`select-none whitespace-nowrap ${companyStyles[company] ?? "text-base font-bold tracking-tight"}`}
          >
            {company}
          </span>
        ))}
      </div>

      <motion.div className="flex w-max items-center gap-8 px-2 md:gap-12" style={{ x }}>
        {renderedGroups.map((_, groupIndex) =>
          companies.map((company) => (
            <span
              key={`${company}-${groupIndex}`}
              className={`text-amber-950/80 select-none whitespace-nowrap ${companyStyles[company] ?? "text-base font-bold tracking-tight"}`}
            >
              {company}
            </span>
          )),
        )}
      </motion.div>
    </div>
  );
}

export default function SocialProofBar() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="relative z-10 bg-amber-400 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-5 px-4 sm:px-6 lg:px-8">
        <p className="text-lg font-bold text-amber-950 md:text-xl">
          Cada vaga pede um curr\u00edculo espec\u00edfico.
        </p>

        <p className="text-center text-xs font-semibold uppercase tracking-[0.05em] text-amber-950/60">
          {socialProofContent.label}
        </p>

        {shouldReduceMotion ? (
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
            {socialProofContent.companies.map((company) => (
              <span
                key={company}
                className={`text-amber-950/80 select-none ${companyStyles[company] ?? "text-base font-bold tracking-tight"}`}
              >
                {company}
              </span>
            ))}
          </div>
        ) : (
          <SocialProofMarquee companies={socialProofContent.companies} />
        )}
      </div>
    </div>
  );
}
