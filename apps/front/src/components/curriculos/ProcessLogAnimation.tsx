'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Brain, Zap, CheckCircle2, Loader2 } from 'lucide-react';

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
  const statusMessage =
    state === 'ANALYZING'
      ? 'Analisando contexto da vaga e dados do curriculo'
      : state === 'RENDERING'
        ? 'Consolidando versao final para revisao'
        : 'Sua versao otimizada esta chegando';

  useEffect(() => {
    if (state === 'ERROR' || state === 'SUCCESS') return;

    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : prev));
    }, 3500);

    return () => clearInterval(interval);
  }, [state]);

  return (
    <div className="w-full max-w-md space-y-8 p-6">
      <div className="space-y-6">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index < currentStep;
          const isActive = index === currentStep && state !== 'ERROR' && state !== 'SUCCESS';
          
          return (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ 
                opacity: index <= currentStep ? 1 : 0.3, 
                x: 0,
                scale: isActive ? 1.02 : 1
              }}
              className={`relative flex items-start gap-4 rounded-2xl border p-4 transition-all ${
                isActive 
                  ? 'border-brand/30 bg-brand/5 shadow-lg shadow-brand/5' 
                  : isCompleted 
                    ? 'border-emerald-500/20 bg-emerald-500/5' 
                    : 'border-border bg-muted/20'
              }`}
            >
              <div className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all ${
                isCompleted 
                  ? 'bg-emerald-500 text-white' 
                  : isActive 
                    ? 'bg-brand text-white shadow-lg shadow-brand/30' 
                    : 'bg-muted text-muted-foreground'
              }`}>
                {isCompleted ? (
                  <CheckCircle2 size={18} />
                ) : isActive ? (
                  <Loader2 size={18} className="animate-spin" />
                ) : (
                  <Icon size={18} />
                )}
              </div>

              <div className="space-y-1">
                <h4 className={`text-sm font-bold transition-colors ${
                  isActive ? 'text-foreground' : isCompleted ? 'text-emerald-600' : 'text-muted-foreground'
                }`}>
                  {step.label}
                </h4>
                <AnimatePresence>
                  {isActive && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="text-xs text-muted-foreground leading-relaxed"
                    >
                      {step.description}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {isActive && (
                <motion.div
                  layoutId="active-indicator"
                  className="absolute inset-0 rounded-2xl border-2 border-brand/20 pointer-events-none"
                />
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-3 text-center">
        <div className="flex items-center gap-2">
           <div className="h-1 w-1 rounded-full bg-brand animate-bounce [animation-delay:-0.3s]" />
           <div className="h-1 w-1 rounded-full bg-brand animate-bounce [animation-delay:-0.15s]" />
           <div className="h-1 w-1 rounded-full bg-brand animate-bounce" />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
          {statusMessage}
        </p>
      </div>
    </div>
  );
}
