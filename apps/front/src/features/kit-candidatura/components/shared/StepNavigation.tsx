'use client';

import { Button } from '@/components/ui/button';

interface StepNavigationProps {
  onContinue: () => void;
  onBack?: () => void;
  continueLabel?: string;
  backLabel?: string;
  continueDisabled?: boolean;
  isLoading?: boolean;
  showBack?: boolean;
}

export function StepNavigation({
  onContinue,
  onBack,
  continueLabel = 'Continuar',
  backLabel = 'Voltar',
  continueDisabled = false,
  isLoading = false,
  showBack = true,
}: StepNavigationProps) {
  return (
    <div className="border-t border-slate-200 bg-white px-5 py-4">
      <div className="flex flex-col gap-2">
        {/* Botão primário — sempre presente */}
        <Button
          onClick={onContinue}
          disabled={continueDisabled || isLoading}
          className="h-12 w-full font-bold bg-brand text-brand-foreground hover:bg-brand/90 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
          type="button"
        >
          {isLoading ? 'Processando...' : continueLabel}
        </Button>

        {/* Botão Voltar — condicional */}
        {showBack && onBack && (
          <Button
            variant="outline"
            onClick={onBack}
            className="h-12 w-full border-slate-300 text-slate-700 hover:bg-slate-50"
            type="button"
          >
            {backLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
