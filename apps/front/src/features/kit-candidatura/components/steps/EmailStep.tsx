'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useKitCandidaturaStore } from '../../store/useKitCandidaturaStore';
import { validateEmail } from '../../lib/validation';
import { EMAIL_MAX_LENGTH } from '../../lib/constants';
import { StepNavigation } from '../shared/StepNavigation';

export function EmailStep() {
  const draft = useKitCandidaturaStore((s) => s.draft);
  const updateDraft = useKitCandidaturaStore((s) => s.updateDraft);
  const goNext = useKitCandidaturaStore((s) => s.goNext);

  const [email, setEmail] = useState(draft.email);
  const [touched, setTouched] = useState(false);

  const isValid = validateEmail(email);
  const showError = touched && !isValid && email.length > 0;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.slice(0, EMAIL_MAX_LENGTH);
    setEmail(value);
    if (!touched) setTouched(true);
  };

  const handleContinue = () => {
    if (!isValid) {
      setTouched(true);
      return;
    }
    updateDraft({ email });
    goNext();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-5">
        <Label htmlFor="kit-email" className="text-[0.95rem] font-semibold text-slate-900">
          Confirme seu e-mail
        </Label>
        <p className="mt-1 text-sm text-slate-600">
          Informe seu e-mail pessoal para iniciar o processo de solicitação de kit de candidatura
        </p>
        <Input
          id="kit-email"
          type="email"
          value={email}
          onChange={handleChange}
          onBlur={() => setTouched(true)}
          maxLength={EMAIL_MAX_LENGTH}
          placeholder="seu@email.com"
          className="mt-3 border-slate-300 bg-white text-slate-900 placeholder:text-slate-500 focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/25"
          autoFocus
        />
        {showError && (
          <p className="mt-1.5 text-sm text-destructive">
            Formato de e-mail inválido. Verifique se contém @ e um domínio válido.
          </p>
        )}
      </div>

      <StepNavigation
        onContinue={handleContinue}
        continueDisabled={!isValid}
        showBack={false}
      />
    </div>
  );
}
