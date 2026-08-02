import { useAssistantTranslation } from '@/features/assistant/useAssistantTranslation';
import { useAssistantFlow } from '@/features/assistant/useAssistantFlow';
import { AssistantHeader } from './AssistantHeader';
import { AssistantProgress } from './AssistantProgress';
import { AssistantMessageList } from './AssistantMessageList';
import { AssistantQuickReplies } from './AssistantQuickReplies';
import { AssistantInput } from './AssistantInput';
import { AssistantCanvasCta } from './AssistantCanvasCta';
import { getInstitutionalRoutePath } from '@/lib/seo/institutional-routes';
import type { RouteUiLanguage } from '@/lib/seo/route-locale';

interface AssistantConversationProps {
  mode: 'page' | 'popup';
  onClose?: () => void;
  maxContextQuestions?: number;
}

export function AssistantConversation({ mode, onClose, maxContextQuestions = 1 }: AssistantConversationProps) {
  const { i18n } = useAssistantTranslation();
  const { state, handleSelectObjective, handleAnswerQuestion, handleSendFreeText } = useAssistantFlow({
    sourceMode: mode,
    maxContextQuestions,
  });

  const language = i18n.language || 'pt';
  const locale = language.startsWith('en') ? 'en' : language.startsWith('es') ? 'es' : 'pt';
  const privacyHref = getInstitutionalRoutePath('privacidade', locale as RouteUiLanguage);

  if (mode === 'popup') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="chat-title"
        className="
          fixed z-50
          w-full h-full inset-0
          sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[520px] sm:w-[380px]
          xl:bottom-24 xl:right-8 xl:h-[600px] xl:w-[420px]
          flex flex-col
          bg-card/95 backdrop-blur-md
          border border-border/80
          shadow-2xl sm:rounded-2xl overflow-hidden
          transition-all duration-300 ease-out
        "
      >
        <AssistantHeader mode={mode} onClose={onClose} />
        
        <AssistantProgress status={state.status} />

        <AssistantMessageList
          messages={state.messages}
          isTyping={state.isTyping}
          onAnswerQuestion={handleAnswerQuestion}
          status={state.status}
        />

        <AssistantQuickReplies
          onSelect={handleSelectObjective}
          status={state.status}
        />

        <AssistantCanvasCta
          context={state.context}
          status={state.status}
        />

        <AssistantInput
          onSend={handleSendFreeText}
          isTyping={state.isTyping}
          status={state.status}
          privacyHref={privacyHref}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full h-full flex-1 overflow-hidden bg-card">
      <AssistantHeader mode={mode} onClose={onClose} />

      <AssistantProgress status={state.status} />

      <AssistantMessageList
        messages={state.messages}
        isTyping={state.isTyping}
        onAnswerQuestion={handleAnswerQuestion}
        status={state.status}
      />

      <AssistantQuickReplies
        onSelect={handleSelectObjective}
        status={state.status}
      />

      <AssistantCanvasCta
        context={state.context}
        status={state.status}
      />

      <AssistantInput
        onSend={handleSendFreeText}
        isTyping={state.isTyping}
        status={state.status}
        privacyHref={privacyHref}
      />
    </div>
  );
}
