import type { AssistantContext, AssistantMessage, AssistantStatus } from './assistant.types';

const STORAGE_KEY = 'applin_assistant_context';
const MESSAGES_KEY = 'applin_assistant_messages';
const STATUS_KEY = 'applin_assistant_status';
const INDEX_KEY = 'applin_assistant_index';

export function saveAssistantSession(
  context: AssistantContext,
  messages: AssistantMessage[],
  status: AssistantStatus,
  currentQuestionIndex: number
) {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(context));
    sessionStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
    sessionStorage.setItem(STATUS_KEY, status);
    sessionStorage.setItem(INDEX_KEY, currentQuestionIndex.toString());
  } catch (err) {
    console.error('Failed to save assistant session:', err);
  }
}

export function loadAssistantSession(): {
  context: AssistantContext;
  messages: AssistantMessage[];
  status: AssistantStatus;
  currentQuestionIndex: number;
} | null {
  if (typeof window === 'undefined') return null;
  try {
    const rawContext = sessionStorage.getItem(STORAGE_KEY);
    const rawMessages = sessionStorage.getItem(MESSAGES_KEY);
    const rawStatus = sessionStorage.getItem(STATUS_KEY) as AssistantStatus | null;
    const rawIndex = sessionStorage.getItem(INDEX_KEY);

    if (!rawContext || !rawMessages || !rawStatus || rawIndex === null) {
      return null;
    }

    const context = JSON.parse(rawContext) as AssistantContext;

    if (context.expiresAt && new Date(context.expiresAt) < new Date()) {
      clearAssistantSession();
      return null;
    }

    const messages = JSON.parse(rawMessages) as AssistantMessage[];
    const currentQuestionIndex = parseInt(rawIndex, 10);

    return {
      context,
      messages,
      status: rawStatus,
      currentQuestionIndex,
    };
  } catch {
    clearAssistantSession();
    return null;
  }
}

export function clearAssistantSession() {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(MESSAGES_KEY);
    sessionStorage.removeItem(STATUS_KEY);
    sessionStorage.removeItem(INDEX_KEY);
  } catch (err) {
    console.error('Failed to clear assistant session:', err);
  }
}
