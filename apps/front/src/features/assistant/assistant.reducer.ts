import type {
  AssistantState,
  AssistantStatus,
  AssistantMessage,
  AssistantContext,
  AssistantObjective,
  AssistantAnswer,
  AssistantQuestionOption,
} from './assistant.types';
import type { CanvasPersonaKey } from '@/config/canvas-personas';

export type AssistantAction =
  | { type: 'SET_STATUS'; payload: AssistantStatus }
  | { type: 'SET_OBJECTIVE'; payload: { objective: AssistantObjective; persona: CanvasPersonaKey | null; userMessageText: string; botResponseText: string; questionId?: string; options?: AssistantQuestionOption[]; skipUserMessage?: boolean } }
  | { type: 'ANSWER_QUESTION'; payload: { questionId: string; optionId: string; value: string; userMessageText: string; botResponseText?: string; isLast: boolean; skipUserMessage?: boolean } }
  | { type: 'ADD_MESSAGE'; payload: AssistantMessage }
  | { type: 'SET_TYPING'; payload: boolean }
  | { type: 'LOAD_STORAGE'; payload: { context: AssistantContext; messages: AssistantMessage[]; status: AssistantStatus; currentQuestionIndex: number } }
  | { type: 'RESET_FLOW'; payload: { welcomeMessage: AssistantMessage; sourceMode: 'page' | 'popup' } };

export const getInitialState = (welcomeMessage: AssistantMessage, sourceMode: 'page' | 'popup'): AssistantState => {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours
  return {
    status: 'selecting-objective',
    context: {
      version: 'v1',
      objective: null,
      persona: null,
      refinement: null,
      answers: [],
      sourceMode,
      startedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    },
    messages: [welcomeMessage],
    currentQuestionIndex: 0,
    isTyping: false,
  };
};

export function assistantReducer(state: AssistantState, action: AssistantAction): AssistantState {
  switch (action.type) {
    case 'SET_STATUS':
      return { ...state, status: action.payload };

    case 'SET_OBJECTIVE': {
      const { objective, persona, userMessageText, botResponseText, questionId, options, skipUserMessage } = action.payload;
      
      const botMsg: AssistantMessage = {
        id: `bot-obj-${Date.now()}`,
        sender: 'bot',
        text: botResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        optionsPrompt: questionId && options ? { questionId, options } : undefined,
      };

      const newMessages = [...state.messages];
      if (!skipUserMessage) {
        const userMsg: AssistantMessage = {
          id: `user-obj-${Date.now()}`,
          sender: 'user',
          text: userMessageText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        newMessages.push(userMsg);
      }
      newMessages.push(botMsg);

      return {
        ...state,
        status: questionId ? 'asking-context' : 'ready',
        context: {
          ...state.context,
          objective,
          persona,
        },
        messages: newMessages,
        currentQuestionIndex: 0,
      };
    }

    case 'ANSWER_QUESTION': {
      const { questionId, optionId, value, userMessageText, botResponseText, isLast, skipUserMessage } = action.payload;
      
      const newAnswer: AssistantAnswer = { questionId, optionId, value };
      const answers = [...state.context.answers, newAnswer];

      const newMessages = [...state.messages];
      if (!skipUserMessage) {
        const userMsg: AssistantMessage = {
          id: `user-ans-${Date.now()}`,
          sender: 'user',
          text: userMessageText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        newMessages.push(userMsg);
      }

      if (botResponseText) {
        const botMsg: AssistantMessage = {
          id: `bot-ans-${Date.now()}`,
          sender: 'bot',
          text: botResponseText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        newMessages.push(botMsg);
      }

      return {
        ...state,
        status: isLast ? 'ready' : 'asking-context',
        context: {
          ...state.context,
          answers,
          refinement: value,
        },
        messages: newMessages,
        currentQuestionIndex: state.currentQuestionIndex + 1,
      };
    }

    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload],
      };

    case 'SET_TYPING':
      return {
        ...state,
        isTyping: action.payload,
      };

    case 'LOAD_STORAGE':
      return {
        ...state,
        status: action.payload.status,
        context: action.payload.context,
        messages: action.payload.messages,
        currentQuestionIndex: action.payload.currentQuestionIndex,
      };

    case 'RESET_FLOW':
      return getInitialState(action.payload.welcomeMessage, action.payload.sourceMode);

    default:
      return state;
  }
}
