import type { CanvasPersonaKey } from '@/config/canvas-personas';

export type AssistantObjective =
  | 'estagio'
  | 'primeiro-emprego'
  | 'transicao'
  | 'programador'
  | 'gupy'
  | 'geral';

export interface AssistantAnswer {
  questionId: string;
  optionId: string;
  value: string;
}

export interface AssistantContext {
  version: 'v1';
  objective: AssistantObjective | null;
  persona: CanvasPersonaKey | null;
  refinement: string | null;
  answers: AssistantAnswer[];
  sourceMode: 'page' | 'popup';
  startedAt: string;
  expiresAt: string;
}

export interface AssistantMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  timestamp: string;
  action?: {
    label: string;
    persona: CanvasPersonaKey | null;
  };
  optionsPrompt?: {
    questionId: string;
    options: Array<{
      id: string;
      labelKey: string;
      value: string;
    }>;
  };
}

export interface AssistantQuestionOption {
  id: string;
  labelKey: string;
  value: string;
}

export interface AssistantQuestion {
  id: string;
  messageKey: string;
  options: AssistantQuestionOption[];
}

export interface AssistantFlowConfig {
  objective: AssistantObjective;
  persona: CanvasPersonaKey | null;
  intentKeywords: string[];
  initialOptionKey: string;
  responseKey: string;
  contextQuestions: AssistantQuestion[];
  recommendationKey: string;
  actionKey: string;
}

export type AssistantStatus =
  | 'selecting-objective'
  | 'asking-context'
  | 'preparing'
  | 'ready';

export type AssistantCloseReason =
  | 'header_close_click'
  | 'escape_key';

export interface AssistantState {
  status: AssistantStatus;
  context: AssistantContext;
  messages: AssistantMessage[];
  currentQuestionIndex: number;
  isTyping: boolean;
}
