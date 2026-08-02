import { describe, it, expect, beforeEach } from 'vitest';
import { normalizeIntentText, detectObjectiveFromText } from './assistant.intents';
import { getInitialState, assistantReducer } from './assistant.reducer';
import { saveAssistantSession, loadAssistantSession, clearAssistantSession } from './assistant.storage';
import type { AssistantMessage, AssistantQuestionOption } from './assistant.types';

describe('Assistant Intent Detection', () => {
  it('should normalize text by removing accents and lowercasing', () => {
    expect(normalizeIntentText('Ação acadêmica!')).toBe('acao academica!');
    expect(normalizeIntentText('  ESTÁGIO  ')).toBe('estagio');
  });

  it('should match objective keyword accurately', () => {
    const devFlow = detectObjectiveFromText('Quero uma vaga de programador dev');
    expect(devFlow).not.toBeNull();
    expect(devFlow?.objective).toBe('programador');

    const gupyFlow = detectObjectiveFromText('preciso passar na gupy');
    expect(gupyFlow).not.toBeNull();
    expect(gupyFlow?.objective).toBe('gupy');
  });

  it('should return null for unrecognized intents', () => {
    const unmatched = detectObjectiveFromText('quero ser médico');
    expect(unmatched).toBeNull();
  });
});

describe('Assistant Reducer', () => {
  const welcomeMessage: AssistantMessage = {
    id: 'welcome',
    sender: 'bot',
    text: 'Olá',
    timestamp: '12:00',
  };

  it('should initialize state correctly', () => {
    const state = getInitialState(welcomeMessage, 'page');
    expect(state.status).toBe('selecting-objective');
    expect(state.messages).toHaveLength(1);
    expect(state.messages[0].id).toBe('welcome');
    expect(state.context.sourceMode).toBe('page');
  });

  it('should set objective correctly', () => {
    const state = getInitialState(welcomeMessage, 'page');
    const options: AssistantQuestionOption[] = [{ id: 'opt1', labelKey: 'lbl', value: 'val' }];
    const newState = assistantReducer(state, {
      type: 'SET_OBJECTIVE',
      payload: {
        objective: 'estagio',
        persona: 'estagio',
        userMessageText: 'Estágio',
        botResponseText: 'Temos estágio',
        questionId: 'exp',
        options,
      },
    });

    expect(newState.status).toBe('asking-context');
    expect(newState.context.objective).toBe('estagio');
    expect(newState.context.persona).toBe('estagio');
    expect(newState.messages).toHaveLength(3); // welcome + user + bot
  });

  it('should only expose the canvas CTA when the flow is ready', () => {
    const state = getInitialState(welcomeMessage, 'popup');
    const askingState = assistantReducer(state, {
      type: 'SET_OBJECTIVE',
      payload: {
        objective: 'geral',
        persona: null,
        userMessageText: 'Geral',
        botResponseText: 'Vamos analisar',
        questionId: 'experience',
        options: [{ id: 'specific-job', labelKey: 'assistant.answers.geral.specificJob', value: 'specific-job' }],
      },
    });

    expect(askingState.status).toBe('asking-context');

    const readyState = assistantReducer(askingState, {
      type: 'ANSWER_QUESTION',
      payload: {
        questionId: 'experience',
        optionId: 'specific-job',
        value: 'specific-job',
        userMessageText: 'Tenho uma vaga específica',
        botResponseText: 'Entendi',
        isLast: true,
      },
    });

    expect(readyState.status).toBe('ready');
  });

  it('should reset the flow back to objective selection', () => {
    const state = getInitialState(welcomeMessage, 'page');
    const selectedState = assistantReducer(state, {
      type: 'SET_OBJECTIVE',
      payload: {
        objective: 'estagio',
        persona: 'estagio',
        userMessageText: 'Estágio',
        botResponseText: 'Vamos considerar projetos',
      },
    });

    const resetState = assistantReducer(selectedState, {
      type: 'RESET_FLOW',
      payload: {
        welcomeMessage,
        sourceMode: 'page',
      },
    });

    expect(resetState.status).toBe('selecting-objective');
    expect(resetState.context.objective).toBeNull();
    expect(resetState.messages).toHaveLength(1);
  });
});

describe('Assistant Storage', () => {
  beforeEach(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.clear();
    }
  });

  it('should save and load session correctly', () => {
    const context = {
      version: 'v1' as const,
      objective: 'estagio' as const,
      persona: 'estagio' as const,
      refinement: 'no-formal-experience',
      answers: [],
      sourceMode: 'page' as const,
      startedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 1000 * 60 * 60).toISOString(),
    };
    const messages: AssistantMessage[] = [];
    
    saveAssistantSession(context, messages, 'asking-context', 1);

    const loaded = loadAssistantSession();
    expect(loaded).not.toBeNull();
    expect(loaded?.context.objective).toBe('estagio');
    expect(loaded?.status).toBe('asking-context');
  });

  it('should not load expired session', () => {
    const context = {
      version: 'v1' as const,
      objective: 'estagio' as const,
      persona: 'estagio' as const,
      refinement: 'no-formal-experience',
      answers: [],
      sourceMode: 'page' as const,
      startedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
      expiresAt: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
    };
    const messages: AssistantMessage[] = [];
    
    saveAssistantSession(context, messages, 'asking-context', 1);

    const loaded = loadAssistantSession();
    expect(loaded).toBeNull();
  });

  it('should clear saved assistant session', () => {
    const context = {
      version: 'v1' as const,
      objective: 'geral' as const,
      persona: null,
      refinement: null,
      answers: [],
      sourceMode: 'popup' as const,
      startedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 1000 * 60 * 60).toISOString(),
    };

    saveAssistantSession(context, [], 'ready', 1);
    clearAssistantSession();

    expect(loadAssistantSession()).toBeNull();
  });
});
