import { describe, it, expect, beforeEach } from 'vitest';
import { normalizeIntentText, detectObjectiveFromText } from './assistant.intents';
import { getInitialState, assistantReducer } from './assistant.reducer';
import { saveAssistantSession, loadAssistantSession } from './assistant.storage';
import type { AssistantMessage } from './assistant.types';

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
    const newState = assistantReducer(state, {
      type: 'SET_OBJECTIVE',
      payload: {
        objective: 'estagio',
        persona: 'estagio',
        userMessageText: 'Estágio',
        botResponseText: 'Temos estágio',
        questionId: 'exp',
        options: [{ id: 'opt1', labelKey: 'lbl', value: 'val' }],
      },
    });

    expect(newState.status).toBe('asking-context');
    expect(newState.context.objective).toBe('estagio');
    expect(newState.context.persona).toBe('estagio');
    expect(newState.messages).toHaveLength(3); // welcome + user + bot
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
});
