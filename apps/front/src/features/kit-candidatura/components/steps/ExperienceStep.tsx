'use client';

import { useCallback, useState } from 'react';
import { cn } from '@/lib/utils';
import { useKitCandidaturaStore } from '../../store/useKitCandidaturaStore';
import { useKitCandidaturaAnalytics } from '../../hooks/useKitCandidaturaAnalytics';
import { playCanvasClickSound } from '@/features/canvas/interaction/canvas-feedback';
import type { KitCandidaturaExperience } from '../../domain';
import { StepNavigation } from '../shared/StepNavigation';

const EXPERIENCE_OPTIONS: { value: KitCandidaturaExperience; label: string; image: string }[] = [
  { value: 'formal', label: 'Com carteira assinada', image: '/images/canva/experience_clt_formal.png' },
  { value: 'self_employed', label: 'Por conta própria', image: '/images/canva/experience_self_employed.png' },
  { value: 'odd_jobs', label: 'Fazendo bicos/serviços', image: '/images/canva/experience_gig_work.png' },
  { value: 'mixed', label: 'Um pouco de cada', image: '/images/canva/experience_mixed_background.png' },
  { value: 'new_area', label: 'Ainda não trabalhei nessa área', image: '/images/canva/experience_no_experience.png' },
];

export function ExperienceStep() {
  const draft = useKitCandidaturaStore((s) => s.draft);
  const updateDraft = useKitCandidaturaStore((s) => s.updateDraft);
  const goNext = useKitCandidaturaStore((s) => s.goNext);
  const goBack = useKitCandidaturaStore((s) => s.goBack);
  const setError = useKitCandidaturaStore((s) => s.setError);
  const error = useKitCandidaturaStore((s) => s.error);
  const { trackStepBackClicked } = useKitCandidaturaAnalytics();

  const [selected, setSelected] = useState<KitCandidaturaExperience | null>(draft.experienceType);

  const handleSelect = useCallback((value: KitCandidaturaExperience) => {
    setSelected(value);
    if (error) setError(null);
    playCanvasClickSound();

    // Auto-advance after a short delay for visual feedback
    setTimeout(() => {
      try {
        useKitCandidaturaStore.getState().updateDraft({ experienceType: value });
        useKitCandidaturaStore.getState().goNext();
      } catch {
        setError('Não foi possível salvar. Tente novamente.');
      }
    }, 250);
  }, [error, setError]);

  const handleContinue = () => {
    if (!selected) return;
    try {
      updateDraft({ experienceType: selected });
      goNext();
    } catch {
      setError('Não foi possível salvar. Tente novamente.');
    }
  };

  const handleBack = () => {
    trackStepBackClicked('experience');
    goBack();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-5">
        <p className="text-sm text-muted-foreground">
          Selecione o tipo de experiência profissional que mais se aplica a você.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {EXPERIENCE_OPTIONS.map((option) => (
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
      />
    </div>
  );
}
