import { useRef, useEffect } from 'react';
import type { AssistantMessage, AssistantContext, AssistantObjective } from '@/features/assistant/assistant.types';
import { AssistantMessageBubble } from './AssistantMessageBubble';
import { AssistantQuickReplies } from './AssistantQuickReplies';

interface AssistantMessageListProps {
  messages: AssistantMessage[];
  isTyping: boolean;
  onAnswerQuestion: (questionId: string, optionId: string, value: string, labelKey: string) => void;
  status: string;
  context?: AssistantContext;
  onSelectObjective: (objective: AssistantObjective) => void;
}

export function AssistantMessageList({
  messages,
  isTyping,
  onAnswerQuestion,
  status,
  context,
  onSelectObjective,
}: AssistantMessageListProps) {
  const containerEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    containerEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping, status]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/5 scrollbar-thin">
      {messages.map((msg, idx) => {
        const isLastBotMsg =
          msg.sender === 'bot' &&
          messages.slice(idx + 1).filter((m) => m.sender === 'bot').length === 0;

        return (
          <AssistantMessageBubble
            key={msg.id}
            message={msg}
            onAnswerQuestion={onAnswerQuestion}
            showOptions={isLastBotMsg && status === 'asking-context'}
            status={status}
            context={context}
            isLast={idx === messages.length - 1}
          />
        );
      })}

      <AssistantQuickReplies
        onSelect={onSelectObjective}
        status={status}
      />

      {isTyping && (
        <div className="flex flex-col max-w-[85%] mr-auto items-start animate-in fade-in duration-200">
          <div className="bg-muted border border-border/40 rounded-2xl rounded-tl-none px-4 py-3 flex gap-1 items-center">
            <span className="h-2 w-2 rounded-full bg-muted-foreground/45 animate-bounce [animation-delay:-0.3s]" />
            <span className="h-2 w-2 rounded-full bg-muted-foreground/45 animate-bounce [animation-delay:-0.15s]" />
            <span className="h-2 w-2 rounded-full bg-muted-foreground/45 animate-bounce" />
          </div>
        </div>
      )}

      <div ref={containerEndRef} />
    </div>
  );
}
