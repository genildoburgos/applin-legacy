'use client';

import { useState, useEffect } from 'react';
import { useSafeTranslation } from '@/hooks/useSafeTranslation';
import { motion } from 'framer-motion';
import { Clock3, Lightbulb, PencilLine, Sparkles } from 'lucide-react';

interface GeneratingStepsProps {
  elapsedSeconds?: number;
}

export default function GeneratingSteps({ elapsedSeconds = 0 }: GeneratingStepsProps) {
  const { t } = useSafeTranslation();
  const [mounted, setMounted] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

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

  useEffect(() => {
    if (currentStep >= STEPS.length - 1) return;
    const timer = setTimeout(() => {
      setCurrentStep((prev) => prev + 1);
    }, STEPS[currentStep].durationMs);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep]);

  useEffect(() => {
    const target = STEPS[currentStep]?.targetProgress ?? 95;
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= target) {
          clearInterval(interval);
          return prev;
        }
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
    <div className="w-full max-w-sm mx-auto flex flex-col gap-6">

      {/* Spinner + label animado */}
      <div className="flex flex-col items-center gap-4">
        <div className="relative flex h-20 w-20 items-center justify-center">
          <motion.div
            className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-brand border-r-brand/40"
            animate={{ rotate: 360 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="absolute inset-2 rounded-full border-[2px] border-transparent border-b-brand/60"
            animate={{ rotate: -360 }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
          />
          <motion.div
            className="flex h-10 w-10 items-center justify-center rounded-full border border-brand/30 bg-brand/10"
            animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Sparkles size={16} className="shrink-0 text-brand" />
          </motion.div>
        </div>

        <div className="text-center space-y-1">
          <motion.p
            key={currentStep}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="text-lg font-extrabold text-foreground"
            suppressHydrationWarning
          >
            {STEPS[currentStep].label}
          </motion.p>
          <p className="text-xs text-muted-foreground/70 font-medium" suppressHydrationWarning>
            {isTakingLong ? t('generating.takingLong') : t('generating.calibrating')}
          </p>
        </div>
      </div>

      {/* Barra de progresso */}
      <div className="flex flex-col gap-1.5">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-border">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-orange-500 via-brand to-yellow-400"
            initial={{ width: '0%' }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: 'easeOut', duration: 0.6 }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-semibold text-muted-foreground/70">
          <span suppressHydrationWarning>{t('generating.stepCounter', { current: currentStep + 1, total: STEPS.length })}</span>
          <span>{Math.round(progress)}%</span>
        </div>
      </div>

      {/* Lista de steps */}
      <div className="flex flex-col gap-2.5">
        {STEPS.map((step, index) => {
          const isDone = index < currentStep;
          const isActive = index === currentStep;
          return (
            <motion.div
              key={index}
              className="flex items-center gap-3"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.08, duration: 0.3 }}
            >
              <div className="flex h-5 w-5 shrink-0 items-center justify-center">
                {isDone ? (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                    className="flex h-5 w-5 items-center justify-center rounded-full bg-brand/20"
                  >
                    <svg viewBox="0 0 10 10" className="h-3 w-3 text-brand" fill="none">
                      <path d="M1.5 5L4 7.5L8.5 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </motion.div>
                ) : isActive ? (
                  <motion.div
                    className="h-2.5 w-2.5 rounded-full bg-brand"
                    animate={{ scale: [1, 1.4, 1], opacity: [1, 0.6, 1] }}
                    transition={{ duration: 1.2, repeat: Infinity }}
                  />
                ) : (
                  <div className="h-2.5 w-2.5 rounded-full bg-muted/40" />
                )}
              </div>
              <span
                className={`text-sm transition-colors duration-300 ${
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

      {/* Tips card */}
      <div className="rounded-2xl border border-border/50 bg-surface/80 px-4 py-3.5 text-left">
        <div className="flex items-start gap-3 pb-3">
          <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          <p className="text-xs font-medium leading-relaxed text-muted-foreground/85" suppressHydrationWarning>
            {t('generating.timeWarning')}
          </p>
        </div>
        <div className="flex items-start gap-3 border-t border-border/40 py-3">
          <PencilLine className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          <p className="text-xs font-medium leading-relaxed text-muted-foreground/85" suppressHydrationWarning>
            {t('generating.contextualTip')}
          </p>
        </div>
        <div className="flex items-start gap-3 border-t border-border/40 pt-3">
          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
          <p className="text-xs font-medium leading-relaxed text-muted-foreground/85" suppressHydrationWarning>
            {t('generating.resumeCompletenessTip')}
          </p>
        </div>
      </div>

    </div>
  );
}
