'use client';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useKitCandidaturaStore } from '../../store/useKitCandidaturaStore';
import { useKitCandidaturaAnalytics } from '../../hooks/useKitCandidaturaAnalytics';
import { validateJobDescription } from '../../lib/validation';
import { JOB_DESCRIPTION_MIN_LENGTH, JOB_DESCRIPTION_MAX_LENGTH } from '../../lib/constants';
import { StepNavigation } from '../shared/StepNavigation';

export function JobStep() {
  const draft = useKitCandidaturaStore((s) => s.draft);
  const updateDraft = useKitCandidaturaStore((s) => s.updateDraft);
  const goNext = useKitCandidaturaStore((s) => s.goNext);
  const goBack = useKitCandidaturaStore((s) => s.goBack);
  const { trackStepBackClicked } = useKitCandidaturaAnalytics();

  const [jobDescription, setJobDescription] = useState(draft.jobDescription);
  const [touched, setTouched] = useState(false);

  const isValid = validateJobDescription(jobDescription);
  const trimmedLength = jobDescription.trim().length;
  const showError = touched && !isValid && trimmedLength > 0 && trimmedLength < JOB_DESCRIPTION_MIN_LENGTH;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setJobDescription(value);
    if (!touched) setTouched(true);
  };

  const handleContinue = () => {
    setTouched(true);
    if (!isValid) return;
    updateDraft({ jobDescription });
    goNext();
  };

  const handleSkip = () => {
    updateDraft({ jobDescription: '' });
    goNext();
  };

  const handleBack = () => {
    updateDraft({ jobDescription });
    trackStepBackClicked('job');
    goBack();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-5">
        <p className="text-sm text-muted-foreground">
          Cole abaixo a descrição completa da vaga para a qual deseja se candidatar.
        </p>

        <textarea
          value={jobDescription}
          onChange={handleChange}
          onBlur={() => setTouched(true)}
          maxLength={JOB_DESCRIPTION_MAX_LENGTH}
          placeholder="Cole aqui a descrição da vaga (copie do LinkedIn, Gupy, Indeed ou outro site)"
          rows={8}
          className="mt-3 w-full resize-y rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25 focus:outline-none"
        />

        <div className="mt-1.5 flex items-center justify-between">
          {showError ? (
            <p className="text-xs text-destructive">
              Mínimo de {JOB_DESCRIPTION_MIN_LENGTH} caracteres. Atual: {trimmedLength}.
            </p>
          ) : (
            <span />
          )}
          <p className="text-xs text-muted-foreground">
            {trimmedLength}/{JOB_DESCRIPTION_MAX_LENGTH}
          </p>
        </div>

        {/* Contextual tip card */}
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <Sparkles className="h-5 w-5" />
          </span>
          <p className="text-xs font-medium leading-relaxed text-slate-600">
            Informar a vaga ajuda a adaptar melhor seu currículo aos requisitos. Cole a descrição da vaga ou copie o texto do LinkedIn, Gupy, Indeed ou outro site.
          </p>
        </div>

        {/* Skip option */}
        <button
          type="button"
          onClick={handleSkip}
          className="mt-3 w-full text-center text-xs font-medium text-slate-500 transition-colors hover:text-slate-700"
        >
          Pular esta etapa →
        </button>
      </div>

      <StepNavigation
        onContinue={handleContinue}
        onBack={handleBack}
        continueDisabled={!isValid}
      />
    </div>
  );
}
