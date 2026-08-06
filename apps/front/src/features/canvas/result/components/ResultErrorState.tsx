import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ResultError } from '@/features/canvas/domain';

interface ResultTranslate {
  (key: string, options?: Record<string, unknown>): string;
}

interface ResultErrorStateProps {
  error: ResultError;
  support: {
    link: string;
    label: string;
  };
  t: ResultTranslate;
  onBackToForm: () => void;
}

export function ResultErrorState({ error, support, t, onBackToForm }: ResultErrorStateProps) {
  return (
    <div className="max-w-xl mx-auto py-12 px-6 text-center space-y-6 rounded-3xl border border-border/40 bg-surface/50 p-8 shadow-soft">
      <AlertCircle className="mx-auto h-16 w-16 text-destructive animate-pulse" />
      <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
        {error.type === 'session_expired' ? t('canvas.sessionExpired') : t('canvas.errorGenericTitle')}
      </h2>
      <p className="text-sm text-muted-foreground leading-relaxed">
        {t(error.message)}
      </p>
      <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
        <Button
          variant="brand"
          className="h-12 px-6 font-bold cursor-pointer"
          onClick={onBackToForm}
        >
          {t('canvas.backToForm')}
        </Button>
        {error.type === 'timeout' && (
          <a
            href={support.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center h-12 px-6 rounded-md bg-green-600 hover:bg-green-700 text-white font-bold text-sm transition-colors cursor-pointer"
          >
            {t('canvas.helpBtn', { defaultValue: 'Ajuda' })} {support.label}
          </a>
        )}
      </div>
    </div>
  );
}
