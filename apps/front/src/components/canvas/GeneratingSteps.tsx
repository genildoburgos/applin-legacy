'use client';

import { useState, useEffect } from 'react';

/**
 * Progressive loading messages shown during resume generation.
 * Purely time-based (no API dependency) — messages rotate to keep the user engaged.
 * Timings are calibrated to the real pipeline:
 *   Extract (~12s) → Optimize (~17s) → done (~30s total)
 */

const STEPS = [
  { label: 'Extraindo dados do currículo', durationMs: 5000 },
  { label: 'Mapeando requisitos da vaga', durationMs: 5000 },
  { label: 'Otimizando para sistemas ATS', durationMs: 7000 },
  { label: 'Adaptando linguagem e métricas', durationMs: 7000 },
  { label: 'Finalizando currículo otimizado', durationMs: 10000 },
];

export default function GeneratingSteps() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (currentStep >= STEPS.length - 1) return;

    const timer = setTimeout(() => {
      setCurrentStep((prev) => prev + 1);
    }, STEPS[currentStep].durationMs);

    return () => clearTimeout(timer);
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

      {/* Step atual — apenas uma linha visível por vez */}
      <p
        key={currentStep}
        className="text-sm text-muted-foreground animate-in fade-in duration-500"
      >
        {STEPS[currentStep].label}
      </p>
    </div>
  );
}
