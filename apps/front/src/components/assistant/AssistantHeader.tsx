import { ArrowLeft, MoreHorizontal, X } from 'lucide-react';
import { useAssistantTranslation } from '@/features/assistant/useAssistantTranslation';
import type { AssistantCloseReason } from '@/features/assistant/assistant.types';

interface AssistantHeaderProps {
  mode: 'page' | 'popup';
  isMenuOpen: boolean;
  onMenuOpen: () => void;
  onMenuClose: () => void;
  onClose?: (reason: AssistantCloseReason) => void;
}

export function AssistantHeader({ mode, isMenuOpen, onMenuOpen, onMenuClose, onClose }: AssistantHeaderProps) {
  const { t } = useAssistantTranslation();

  return (
    <header className="grid h-14 shrink-0 grid-cols-[3.5rem_1fr_3.5rem] items-center bg-primary text-primary-foreground border-b border-primary/30">
      <div className="flex items-center justify-start pl-2">
        {isMenuOpen ? (
          <button
            type="button"
            onClick={onMenuClose}
            className="
              flex h-10 w-10 items-center justify-center rounded-lg
              text-primary-foreground transition hover:bg-primary-foreground/15
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2
              focus-visible:ring-offset-primary
            "
            aria-label={t('assistant.actions.menuBackLabel')}
          >
            <ArrowLeft className="h-6 w-6" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onMenuOpen}
            className="
              flex h-10 w-10 items-center justify-center rounded-lg
              text-primary-foreground transition hover:bg-primary-foreground/15
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2
              focus-visible:ring-offset-primary
            "
            aria-label={t('assistant.actions.openMenuLabel')}
          >
            <MoreHorizontal className="h-7 w-7" aria-hidden="true" />
          </button>
        )}
      </div>

      <h3 id="chat-title" className="truncate text-center text-base font-bold leading-tight text-primary-foreground">
        Applin
      </h3>

      <div className="flex items-center justify-end pr-2">
        {onClose && (
          <button
            type="button"
            onClick={() => onClose('header_close_click')}
            className="
              flex h-10 w-10 items-center justify-center rounded-lg
              text-primary-foreground transition hover:bg-primary-foreground/15
              focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground focus-visible:ring-offset-2
              focus-visible:ring-offset-primary
            "
            aria-label={mode === 'page' ? t('assistant.actions.backToSiteLabel') : t('assistant.actions.closeLabel')}
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        )}
      </div>
    </header>
  );
}
