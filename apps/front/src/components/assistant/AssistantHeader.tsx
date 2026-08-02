import { X, Sparkles } from 'lucide-react';
import { useAssistantTranslation } from '@/features/assistant/useAssistantTranslation';

interface AssistantHeaderProps {
  mode: 'page' | 'popup';
  onClose?: () => void;
}

export function AssistantHeader({ mode, onClose }: AssistantHeaderProps) {
  const { t } = useAssistantTranslation();

  return (
    <header className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-primary/10 to-amber-500/10 border-b border-border/60">
      <div className="flex items-center gap-2">
        <div className="relative flex h-8.5 w-8.5 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Sparkles className="h-4.5 w-4.5 animate-pulse" />
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-card" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-foreground leading-tight">
            {t('assistant.title')}
          </h3>
          <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold uppercase tracking-wider">
            {t('assistant.status')}
          </p>
        </div>
      </div>
      {mode === 'popup' && onClose && (
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/80 transition cursor-pointer"
          aria-label={t('assistant.actions.closeLabel')}
        >
          <X className="h-5 w-5" />
        </button>
      )}
    </header>
  );
}
