import { useSafeTranslation } from '@/hooks/useSafeTranslation';

export function useAssistantTranslation() {
  const { t, i18n } = useSafeTranslation();

  const tSafe = (key: string): string => {
    const val = t(key);
    if (val !== key) return val;

    if (key.startsWith('assistant.')) {
      if (key === 'assistant.actions.sendLabel') return t('miniChat.sendLabel');
      if (key === 'assistant.actions.closeLabel') return t('miniChat.closeLabel');
      if (key === 'assistant.errors.unrecognizedText') return t('miniChat.freeTextReply');

      if (key === 'assistant.progress.objective') return 'Objetivo';
      if (key === 'assistant.progress.context') return 'Contexto';
      if (key === 'assistant.progress.start') return 'Começar';

      const fallbackKey = key.replace('assistant.', 'miniChat.');
      const fallbackVal = t(fallbackKey);
      if (fallbackVal !== fallbackKey) {
        return fallbackVal;
      }
    }
    return val;
  };

  return { t: tSafe, i18n };
}
