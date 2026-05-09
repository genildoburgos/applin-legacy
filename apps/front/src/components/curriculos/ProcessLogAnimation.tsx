'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Brain, Zap, CheckCircle2, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProcessLogAnimationProps {
  state: 'ANALYZING' | 'GENERATING' | 'RENDERING' | 'ERROR' | 'SUCCESS';
}

const STEPS = [
  { 
    id: 'analyzing', 
    label: 'Analisando seu currículo base', 
    icon: Brain,
    description: 'Extraindo experiências, competências e conquistas relevantes...'
  },
  { 
    id: 'scanning', 
    label: 'Mapeando requisitos da vaga', 
    icon: Sparkles,
    description: 'Identificando palavras-chave e competências críticas para o ATS...'
  },
  { 
    id: 'optimizing', 
    label: 'Otimizando semântica para IA', 
    icon: Zap,
    description: 'Reescrevendo tópicos para maximizar compatibilidade e impacto...'
  },
];

export default function ProcessLogAnimation({ state }: ProcessLogAnimationProps) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (state === 'ERROR' || state === 'SUCCESS') return;

    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 3500);

    return () => clearInterval(interval);
  }, [state]);

  return (
    <div className="w-full space-y-4">
      <div className="space-y-2">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index < currentStep;
          const isActive = index === currentStep && state !== 'ERROR' && state !== 'SUCCESS';
          
          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0 }}
              animate={{ 
                opacity: index <= currentStep ? 1 : 0.2, 
                scale: isActive ? 1 : 0.98
              }}
              className={cn(
                "relative flex items-center gap-4 rounded-lg border border-border bg-white/[0.02] p-3 transition-all",
                isActive && "border-brand/20 bg-white/[0.04]"
              )}
            >
              <div className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-all",
                isCompleted ? "bg-emerald-500/10 text-emerald-500" : 
                isActive ? "bg-brand/10 text-brand" : "bg-white/5 text-muted-foreground"
              )}>
                {isCompleted ? (
                  <CheckCircle2 size={14} />
                ) : isActive ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Icon size={14} />
                )}
              </div>

              <div className="flex-1">
                <h4 className={cn(
                  "text-xs font-medium transition-colors",
                  isActive ? "text-foreground" : "text-muted-foreground"
                )}>
                  {step.label}
                </h4>
              </div>

              {isActive && (
                <div className="h-1 w-1 rounded-full bg-brand animate-pulse" />
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
