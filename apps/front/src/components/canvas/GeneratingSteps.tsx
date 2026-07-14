'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Progressive loading messages shown during resume generation.
 * Purely time-based (no API dependency) — messages rotate to keep the user engaged.
 */

export default function GeneratingSteps() {
  const { t } = useTranslation();
  const [currentStep, setCurrentStep] = useState(0);

  const STEPS = [
    { label: t('generating.step1'), durationMs: 5000 },
    { label: t('generating.step2'), durationMs: 5000 },
    { label: t('generating.step3'), durationMs: 7000 },
    { label: t('generating.step4'), durationMs: 7000 },
    { label: t('generating.step5'), durationMs: 10000 },
  ];

  useEffect(() => {
    if (currentStep >= STEPS.length - 1) return;

    const timer = setTimeout(() => {
      setCurrentStep((prev) => prev + 1);
    }, STEPS[currentStep].durationMs);

    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  return (
    <div className="flex aspect-[1/1.414] w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-border/50 bg-muted/10 p-8">
      {/* Spinner */}
      <div className="mb-6">
        <svg
          className="h-10 w-10 animate-spin text-brand"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            className="opacity-20"
          />
          <path
            d="M12 2a10 10 0 0 1 10 10"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Step atual */}
      <p
        key={currentStep}
        className="text-sm text-muted-foreground animate-in fade-in duration-500"
      >
        {STEPS[currentStep].label}
      </p>
    </div>
  );
}
