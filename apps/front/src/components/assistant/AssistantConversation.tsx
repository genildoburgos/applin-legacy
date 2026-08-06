import { useCallback, useEffect, useRef, useState } from 'react';
import { useAssistantTranslation } from '@/features/assistant/useAssistantTranslation';
import { useAssistantFlow } from '@/features/assistant/useAssistantFlow';
import { AssistantHeader } from './AssistantHeader';
import { AssistantMessageList } from './AssistantMessageList';
import { AssistantInput } from './AssistantInput';
import { getInstitutionalRoutePath } from '@/lib/seo/institutional-routes';
import { trackEvent } from '@/lib/analytics';
import type { RouteUiLanguage } from '@/lib/seo/route-locale';
import type { AssistantCloseReason } from '@/features/assistant/assistant.types';
import { Sparkles } from 'lucide-react';

interface AssistantConversationProps {
  mode: 'page' | 'popup';
  onClose?: (reason: AssistantCloseReason) => void;
  maxContextQuestions?: number;
}

export function AssistantConversation({ mode, onClose, maxContextQuestions = 1 }: AssistantConversationProps) {
  const { t, i18n } = useAssistantTranslation();
  const { state, handleSelectObjective, handleAnswerQuestion, handleSendFreeText, handleResetFlow } = useAssistantFlow({
    sourceMode: mode,
    maxContextQuestions,
  });

  const language = i18n.language || 'pt';
  const locale = language.startsWith('en') ? 'en' : language.startsWith('es') ? 'es' : 'pt';
  const privacyHref = getInstitutionalRoutePath('privacidade', locale as RouteUiLanguage);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const buildCloseEventPayload = useCallback((reason: AssistantCloseReason) => ({
    assistant_mode: mode,
    flow_version: 'v1',
    locale: i18n.language,
    objective: state.context.objective,
    persona: state.context.persona,
    current_status: state.status,
    current_question_index: state.currentQuestionIndex,
    source_route: typeof window !== 'undefined' ? window.location.pathname : '',
    ...(mode === 'page' ? { exit_reason: reason } : { close_reason: reason }),
  }), [mode, i18n.language, state.context.objective, state.context.persona, state.status, state.currentQuestionIndex]);

  const handleClose = useCallback((reason: AssistantCloseReason) => {
    const payload = buildCloseEventPayload(reason);

    if (mode === 'page') {
      trackEvent('assistant_abandoned', payload);
    } else {
      trackEvent('assistant_closed', payload);
      if (reason === 'escape_key') {
        trackEvent('assistant_abandoned', {
          ...payload,
          exit_reason: reason,
        });
      }
    }

    onClose?.(reason);
  }, [mode, onClose, buildCloseEventPayload]);

  const handleStartNewConversation = useCallback(() => {
    handleResetFlow();
    setIsMenuOpen(false);
  }, [handleResetFlow]);

  const menuPanel = (
    <div className="flex-1 bg-card px-6 py-6">
      <button
        type="button"
        onClick={handleStartNewConversation}
        className="
          flex min-h-12 w-full items-center gap-3 rounded-xl bg-muted/70 px-4 py-3
          text-left text-sm font-semibold text-foreground transition hover:bg-muted
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
          focus-visible:ring-offset-card
        "
      >
        <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />
        <span>{t('assistant.actions.startNewConversation')}</span>
      </button>
    </div>
  );

  useEffect(() => {
    if (mode !== 'popup') return undefined;

    previouslyFocusedElementRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;

    const focusTimer = window.setTimeout(() => {
      const firstQuickReply = dialogRef.current?.querySelector<HTMLButtonElement>('[data-assistant-quick-reply="true"]');
      if (firstQuickReply) {
        firstQuickReply.focus();
      } else {
        dialogRef.current?.focus();
      }
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handleClose('escape_key');
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocusedElementRef.current?.focus();
    };
  }, [mode, handleClose]);

  if (mode === 'popup') {
    return (
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-title"
        tabIndex={-1}
        className="
          fixed z-50
          w-full h-full inset-0
          sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[520px] sm:w-[380px]
          xl:bottom-24 xl:right-8 xl:h-[600px] xl:w-[420px]
          flex min-h-0 flex-col
          bg-card/95 backdrop-blur-md
          border border-border/80
          shadow-2xl sm:rounded-2xl overflow-hidden
          transition-all duration-300 ease-out
          focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2
        "
      >
        <AssistantHeader
          mode={mode}
          isMenuOpen={isMenuOpen}
          onMenuOpen={() => setIsMenuOpen(true)}
          onMenuClose={() => setIsMenuOpen(false)}
          onClose={handleClose}
        />

        {isMenuOpen ? (
          menuPanel
        ) : (
          <>
            <AssistantMessageList
              messages={state.messages}
              isTyping={state.isTyping}
              onAnswerQuestion={handleAnswerQuestion}
              status={state.status}
              context={state.context}
              onSelectObjective={handleSelectObjective}
            />

            <AssistantInput
              onSend={handleSendFreeText}
              isTyping={state.isTyping}
              status={state.status}
              privacyHref={privacyHref}
            />
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-card">
      <AssistantHeader
        mode={mode}
        isMenuOpen={isMenuOpen}
        onMenuOpen={() => setIsMenuOpen(true)}
        onMenuClose={() => setIsMenuOpen(false)}
        onClose={handleClose}
      />

      {isMenuOpen ? (
        menuPanel
      ) : (
        <>
          <AssistantMessageList
            messages={state.messages}
            isTyping={state.isTyping}
            onAnswerQuestion={handleAnswerQuestion}
            status={state.status}
            context={state.context}
            onSelectObjective={handleSelectObjective}
          />

          <AssistantInput
            onSend={handleSendFreeText}
            isTyping={state.isTyping}
            status={state.status}
            privacyHref={privacyHref}
          />
        </>
      )}
    </div>
  );
}
