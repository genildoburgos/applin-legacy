import { useState } from 'react';
import { Send } from 'lucide-react';
import { useAssistantTranslation } from '@/features/assistant/useAssistantTranslation';
import Link from 'next/link';

interface AssistantInputProps {
  onSend: (text: string) => void;
  isTyping: boolean;
  status: string;
  privacyHref: string;
}

export function AssistantInput({ onSend, isTyping, status, privacyHref }: AssistantInputProps) {
  const { t } = useAssistantTranslation();
  const [text, setText] = useState('');

  const isDisabled = isTyping || status === 'ready' || status === 'preparing';

  const handleSend = () => {
    if (!text.trim() || isDisabled) return;
    onSend(text.trim());
    setText('');
  };

  return (
    <div className="shrink-0 border-t border-border/80 bg-card p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <div className="flex gap-2">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !isDisabled) handleSend();
          }}
          placeholder={t('assistant.inputPlaceholder')}
          aria-label={t('assistant.inputLabel')}
          className="
            flex-1 rounded-xl border border-border bg-muted/40
            px-4 py-2.5 text-sm text-foreground placeholder-muted-foreground/60
            focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card
            transition duration-150 disabled:opacity-50
          "
          disabled={isDisabled}
          suppressHydrationWarning
        />
        <button
          onClick={handleSend}
          disabled={!text.trim() || isDisabled}
          className="
            flex h-10 w-10 shrink-0 items-center justify-center
            rounded-xl bg-primary text-primary-foreground shadow
            hover:bg-primary/95 disabled:opacity-40 disabled:hover:bg-primary
            transition duration-150 cursor-pointer
            focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card
          "
          aria-label={t('assistant.actions.sendLabel')}
          suppressHydrationWarning
        >
          <Send className="h-4.5 w-4.5" />
        </button>
      </div>
      <p className="mt-2 text-[10px] text-center text-muted-foreground/60 leading-relaxed" suppressHydrationWarning>
        {t('assistant.disclaimerPrefix')}{' '}
        <Link href={privacyHref} className="underline hover:text-primary transition" suppressHydrationWarning>
          {t('assistant.privacyLink')}
        </Link>
        .
      </p>
    </div>
  );
}
