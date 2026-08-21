'use client';

import { useCallback, useState } from 'react';
import { cn } from '@/lib/utils';
import { useKitCandidaturaStore } from '../../store/useKitCandidaturaStore';
import { useKitCandidaturaAnalytics } from '../../hooks/useKitCandidaturaAnalytics';
import { playCanvasClickSound } from '@/features/canvas/interaction/canvas-feedback';
import type { KitCandidaturaSituation } from '../../domain';
import { StepNavigation } from '../shared/StepNavigation';

const SITUATION_OPTIONS: { value: KitCandidaturaSituation; label: string; image: string }[] = [
  { value: 'working_change', label: 'Estou trabalhando e quero mudar', image: '/images/canva/status_working_change.png' },
  { value: 'unemployed', label: 'Estou sem trabalho', image: '/images/canva/status_unemployed.png' },
  { value: 'returning', label: 'Quero voltar ao mercado', image: '/images/canva/status_returning_market.png' },
  { value: 'first_job', label: 'Estou procurando meu primeiro emprego', image: '/images/canva/status_first_job.png' },
  { value: 'career_change', label: 'Estou mudando de profissão', image: '/images/canva/status_career_transition.png' },
];

export function SituationStep() {
  const draft = useKitCandidaturaStore((s) => s.draft);
  const updateDraft = useKitCandidaturaStore((s) => s.updateDraft);
  const goNext = useKitCandidaturaStore((s) => s.goNext);
  const goBack = useKitCandidaturaStore((s) => s.goBack);
  const setError = useKitCandidaturaStore((s) => s.setError);
  const error = useKitCandidaturaStore((s) => s.error);
  const { trackStepBackClicked } = useKitCandidaturaAnalytics();

  const [selected, setSelected] = useState<KitCandidaturaSituation | null>(draft.situation);

  const handleSelect = useCallback((value: KitCandidaturaSituation) => {
    setSelected(value);
    if (error) setError(null);
    playCanvasClickSound();

    // Auto-advance after a short delay for visual feedback
    setTimeout(() => {
      try {
        useKitCandidaturaStore.getState().updateDraft({ situation: value });
        useKitCandidaturaStore.getState().goNext();
      } catch {
        setError('Não foi possível salvar. Tente novamente.');
      }
    }, 250);
  }, [error, setError]);

  const handleContinue = () => {
    if (!selected) return;
    try {
      updateDraft({ situation: selected });
      goNext();
    } catch {
      setError('Não foi possível salvar. Tente novamente.');
    }
  };

  const handleBack = () => {
    trackStepBackClicked('situation');
    goBack();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-5">
        <p className="text-sm text-muted-foreground">
          Selecione a opção que melhor descreve sua situação profissional atual.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SITUATION_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleSelect(option.value)}
              className={cn(
                'flex min-h-[68px] w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all',
                selected === option.value
                  ? 'border-brand bg-brand/5 ring-1 ring-brand/30'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={option.image}
                alt=""
                className="h-11 w-11 shrink-0 object-contain"
                aria-hidden="true"
              />
              <span className={cn(
                'text-sm leading-snug',
                selected === option.value ? 'font-semibold text-slate-900' : 'font-medium text-slate-700',
              )}>
                {option.label}
              </span>
            </button>
          ))}
        </div>

        {error && (
          <p className="mt-3 text-xs text-destructive">{error}</p>
        )}
      </div>

      <StepNavigation
        onContinue={handleContinue}
        onBack={handleBack}
        continueDisabled={selected === null}
        showBack={false}
      />
    </div>
  );
}
