"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "framer-motion";
import { socialProofContent } from "./config";
import { useTranslation } from "react-i18next";

const companyStyles: Record<string, string> = {
  Google: "text-lg font-normal tracking-tight",
  LinkedIn: "text-lg font-bold tracking-tight",
  Nubank: "text-lg font-extrabold tracking-tighter",
  iFood: "text-lg font-bold tracking-tight",
  "Mercado Livre": "text-base font-bold tracking-tight",
  Itaú: "text-xl font-extrabold tracking-tighter italic",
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
  const loopWidthRef = useRef(0);
  const isPausedRef = useRef(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);
  // Triple the list to guarantee there's never empty space visible
  const repeatedCompanies = [...companies, ...companies, ...companies];

  const measure = useCallback(() => {
    if (!trackRef.current) return;
    // Each copy takes scrollWidth / 3 since we tripled
    const singleSetWidth = trackRef.current.scrollWidth / 3;
    if (singleSetWidth > 0) {
      loopWidthRef.current = singleSetWidth;
      setReady(true);
    }
  }, []);

  useEffect(() => {
    // Measure after fonts load for accurate width
    if (document.fonts?.ready) {
      document.fonts.ready.then(measure);
    } else {
      // Fallback: measure after a short delay
      const timer = setTimeout(measure, 100);
      return () => clearTimeout(timer);
    }
  }, [measure]);

  // Also re-measure on window resize
  useEffect(() => {
    const handleResize = () => measure();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [measure]);

  useAnimationFrame((_, delta) => {
    if (loopWidthRef.current === 0 || isPausedRef.current || !ready) return;

    const distance = (speed * delta) / 1000;
    const current = x.get();
    let next = current - distance;

    // When we've scrolled past one full copy, jump back seamlessly
    if (Math.abs(next) >= loopWidthRef.current) {
      next = next + loopWidthRef.current;
    }

    x.set(next);
  });

  return (
    <div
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
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-background to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-background to-transparent" />
      <motion.div
        className="flex w-max items-center gap-8 px-2 md:gap-12"
        style={{ x }}
        ref={(node: HTMLDivElement | null) => {
          trackRef.current = node;
          if (node) measure();
        }}
      >
        {repeatedCompanies.map((company, index) => (
          <span
            key={`${company}-${index}`}
            className={`text-muted-foreground select-none whitespace-nowrap ${companyStyles[company] ?? "text-base font-bold tracking-tight"}`}
          >
            {company}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export default function SocialProofBar() {
  const shouldReduceMotion = useReducedMotion();
  const { t } = useTranslation();

  return (
    <div className="relative z-10 bg-background py-8">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 sm:px-6 lg:px-8">
        <p className="text-center text-sm font-medium uppercase tracking-widest text-muted-foreground/80">
          {t('socialProof.label')}
        </p>

        {shouldReduceMotion ? (
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
            {socialProofContent.companies.map((company) => (
              <span
                key={company}
                className={`text-muted-foreground select-none ${companyStyles[company] ?? "text-base font-bold tracking-tight"}`}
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
