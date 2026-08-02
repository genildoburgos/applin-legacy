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
      if (key === 'assistant.actions.backToSiteLabel') return 'Voltar para o site';
      if (key === 'assistant.actions.openMenuLabel') return 'Abrir menu';
      if (key === 'assistant.actions.menuBackLabel') return 'Voltar para a conversa';
      if (key === 'assistant.actions.startNewConversation') return 'Começar nova conversa';
      if (key === 'assistant.typingLabel') return 'Applin está preparando a resposta';
      if (key === 'assistant.actions.restart') return 'Recomeçar';
      if (key === 'assistant.actions.restartLabel') return 'Recomeçar orientação';
      if (key === 'assistant.actions.restartConfirm') return 'Recomeçar a orientação?';
      if (key === 'assistant.ctaSubtext') return 'Sem cadastro. Você verá o resultado antes de pagar.';

      if (key === 'assistant.progress.objective') return 'Seu objetivo';
      if (key === 'assistant.progress.context') return 'Seu contexto';
      if (key === 'assistant.progress.start') return 'Começar análise';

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
