'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

/**
 * Progressive loading messages shown during resume generation.
 * Purely time-based (no API dependency) — messages rotate to keep the user engaged.
 * Renders as a centered, immersive card — mobile-first layout.
 */

interface GeneratingStepsProps {
  /** Optional elapsed time in seconds to show a "taking longer" message */
  elapsedSeconds?: number;
  /** Optional callback function to cancel the generation flow */
  onCancel?: () => void;
}

export default function GeneratingSteps({ elapsedSeconds = 0, onCancel }: GeneratingStepsProps) {
  const { t } = useTranslation();
  const [mounted, setMounted] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  // Prevent hydration mismatch: translated text differs between SSR (pt) and
  // client (user's locale). Show nothing until client has mounted & i18n synced.
  useEffect(() => {
    setMounted(true);
  }, []);

  const STEPS = [
    { label: t('generating.step1'), durationMs: 5000, targetProgress: 20 },
    { label: t('generating.step2'), durationMs: 5000, targetProgress: 40 },
    { label: t('generating.step3'), durationMs: 7000, targetProgress: 62 },
    { label: t('generating.step4'), durationMs: 7000, targetProgress: 80 },
    { label: t('generating.step5'), durationMs: 10000, targetProgress: 95 },
  ];

  // Advance steps by time
  useEffect(() => {
    if (currentStep >= STEPS.length - 1) return;

    const timer = setTimeout(() => {
      setCurrentStep((prev) => prev + 1);
    }, STEPS[currentStep].durationMs);

    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  // Smooth progress bar advancing toward step target
  useEffect(() => {
    const target = STEPS[currentStep]?.targetProgress ?? 95;
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= target) {
          clearInterval(interval);
          return prev;
        }
        // Slow crawl: advance 0.4% per tick (100ms), decelerating near target
        const remaining = target - prev;
        const step = Math.max(0.2, remaining * 0.04);
        return Math.min(prev + step, target);
      });
    }, 100);
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  const isTakingLong = elapsedSeconds > 50;

  if (!mounted) return null;

  return (
    <div className="flex flex-col items-center justify-center w-full py-6 lg:py-4 px-4 gap-6 md:gap-8">

      {/* Animated logo / orbital spinner */}
      <div className="relative flex items-center justify-center w-20 h-20">
        {/* Outer rotating ring */}
        <motion.div
          className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-brand border-r-brand/40"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
        />
        {/* Middle counter-rotating ring */}
        <motion.div
          className="absolute inset-2 rounded-full border-[2px] border-transparent border-b-brand/60"
          animate={{ rotate: -360 }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
        />
        {/* Inner pulse */}
        <motion.div
          className="w-9 h-9 rounded-full bg-brand/10 border border-brand/30 flex items-center justify-center"
          animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        >
          <Sparkles size={16} className="text-brand shrink-0" />
        </motion.div>
      </div>

      {/* Text block */}
      <div className="flex flex-col items-center gap-2 text-center max-w-xs">
        <motion.p
          key={currentStep}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="text-base md:text-lg font-bold text-foreground"
        >
          {STEPS[currentStep].label}
        </motion.p>

        <p className="text-xs text-muted-foreground/80 leading-relaxed">
          {isTakingLong
            ? t('generating.takingLong')
            : t('generating.calibrating')}
        </p>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-xs flex flex-col gap-2">
        <div className="w-full h-1.5 rounded-full bg-border overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-brand"
            initial={{ width: '0%' }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: 'easeOut', duration: 0.6 }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground/80">
          <span>{t('generating.stepCounter', { current: currentStep + 1, total: STEPS.length })}</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>

      {/* Steps checklist and time warning */}
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <div className="flex flex-col gap-2">
          {STEPS.map((step, index) => {
            const isDone = index < currentStep;
            const isActive = index === currentStep;
            return (
              <motion.div
                key={index}
                className="flex items-center gap-2.5"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.08, duration: 0.3 }}
              >
                {/* Status dot */}
                <div className="shrink-0 w-4 h-4 flex items-center justify-center">
                  {isDone ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                      className="w-4 h-4 rounded-full bg-brand/20 flex items-center justify-center"
                    >
                      <svg viewBox="0 0 10 10" className="w-2.5 h-2.5 text-brand" fill="none">
                        <path d="M1.5 5L4 7.5L8.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </motion.div>
                  ) : isActive ? (
                    <motion.div
                      className="w-2 h-2 rounded-full bg-brand"
                      animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
                      transition={{ duration: 1.2, repeat: Infinity }}
                    />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-muted/40" />
                  )}
                </div>

                {/* Label */}
                <span
                  className={`text-xs transition-colors duration-300 ${
                    isDone
                      ? 'text-brand font-medium line-through decoration-brand/40'
                      : isActive
                      ? 'text-foreground font-semibold'
                      : 'text-muted-foreground/50'
                  }`}
                >
                  {step.label}
                </span>
              </motion.div>
            );
          })}
        </div>

        {/* Time Warning */}
        <p className="text-center text-[11px] text-muted-foreground/60 leading-relaxed border-t border-border/30 pt-3 mt-1">
          {t('generating.timeWarning')}
        </p>

        {/* Contextual Tip */}
        <p className="text-center text-[11px] text-brand/85 dark:text-brand/80 font-medium leading-relaxed mt-1" suppressHydrationWarning>
          {t('generating.contextualTip', { defaultValue: 'Você poderá revisar e editar todas as informações após a geração.' })}
        </p>

        {onCancel && (
          <div className="flex flex-col items-center gap-1 mt-2">
            <button
              type="button"
              onClick={onCancel}
              className="text-[11px] text-muted-foreground/40 hover:text-muted-foreground/80 transition-colors duration-200 underline underline-offset-2 cursor-pointer font-medium"
            >
              {t('generating.cancelButton')}
            </button>
            {/*
            <span className="text-[9px] text-muted-foreground/35 text-center max-w-[200px] leading-normal italic">
              {t('generating.cancelWarning')}
            </span>
            */}
          </div>
        )}
      </div>
    </div>
  );
}
