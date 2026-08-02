import { useReducer, useEffect, useCallback, useRef } from 'react';
import { useAssistantTranslation } from './useAssistantTranslation';
import { assistantReducer, getInitialState } from './assistant.reducer';
import { saveAssistantSession, loadAssistantSession, clearAssistantSession } from './assistant.storage';
import { ASSISTANT_FLOWS } from './assistant.config';
import { detectObjectiveFromText } from './assistant.intents';
import { getAssistantTypingDelay } from './assistant.timing';
import { trackEvent } from '@/lib/analytics';
import type { AssistantObjective, AssistantMessage } from './assistant.types';

interface UseAssistantFlowProps {
  sourceMode: 'page' | 'popup';
  maxContextQuestions?: number;
}

export function useAssistantFlow({ sourceMode, maxContextQuestions = 1 }: UseAssistantFlowProps) {
  const { t, i18n } = useAssistantTranslation();

  const welcomeMessage = useCallback((): AssistantMessage => ({
    id: 'welcome',
    sender: 'bot',
    text: t('assistant.welcome'),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  }), [t]);

  const [state, dispatch] = useReducer(assistantReducer, null, () => {
    return getInitialState(welcomeMessage(), sourceMode);
  });

  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTypingTimeout = useCallback(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    const session = loadAssistantSession();
    if (session && session.context.sourceMode === sourceMode) {
      dispatch({ type: 'LOAD_STORAGE', payload: session });
    } else {
      trackEvent('assistant_viewed', {
        assistant_mode: sourceMode,
        flow_version: 'v1',
        locale: i18n.language,
        source_route: typeof window !== 'undefined' ? window.location.pathname : '',
      });
    }
    return () => {
      clearTypingTimeout();
    };
  }, [sourceMode, i18n.language, clearTypingTimeout]);

  useEffect(() => {
    if (state && state.status !== 'selecting-objective') {
      saveAssistantSession(state.context, state.messages, state.status, state.currentQuestionIndex);
    }
  }, [state]);

  const handleSelectObjective = useCallback((objective: AssistantObjective) => {
    clearTypingTimeout();
    const flow = ASSISTANT_FLOWS[objective];
    if (!flow) return;

    if (stateRef.current?.context.objective === null) {
      trackEvent('assistant_started', {
        assistant_mode: sourceMode,
        flow_version: 'v1',
        locale: i18n.language,
        objective,
      });
    }

    trackEvent('assistant_objective_selected', {
      assistant_mode: sourceMode,
      flow_version: 'v1',
      locale: i18n.language,
      objective,
      persona: flow.persona,
    });

    const userMessageText = t(flow.initialOptionKey);
    const botResponseText = t(flow.responseKey);

    const questions = flow.contextQuestions;
    const hasQuestions = questions && questions.length > 0 && maxContextQuestions > 0;
    const nextQuestion = hasQuestions ? questions[0] : undefined;

    dispatch({ type: 'SET_TYPING', payload: true });

    typingTimeoutRef.current = setTimeout(() => {
      dispatch({ type: 'SET_TYPING', payload: false });
      dispatch({
        type: 'SET_OBJECTIVE',
        payload: {
          objective,
          persona: flow.persona,
          userMessageText,
          botResponseText,
          questionId: nextQuestion?.id,
          options: nextQuestion ? nextQuestion.options.map((opt) => ({
            id: opt.id,
            labelKey: opt.labelKey,
            value: opt.value,
          })) : undefined,
        },
      });
    }, getAssistantTypingDelay('objective'));
  }, [sourceMode, i18n.language, maxContextQuestions, t, clearTypingTimeout]);

  const handleAnswerQuestion = useCallback((questionId: string, optionId: string, value: string, labelKey: string) => {
    clearTypingTimeout();
    const currentObjective = stateRef.current?.context.objective;
    if (!currentObjective) return;

    const flow = ASSISTANT_FLOWS[currentObjective];
    if (!flow) return;

    trackEvent('assistant_context_answered', {
      assistant_mode: sourceMode,
      flow_version: 'v1',
      locale: i18n.language,
      objective: currentObjective,
      question_id: questionId,
      answer_id: optionId,
      answer_value: value,
    });

    const userMessageText = t(labelKey);
    const nextIndex = (stateRef.current?.currentQuestionIndex ?? 0) + 1;
    const questions = flow.contextQuestions;
    const isLast = nextIndex >= questions.length || nextIndex >= maxContextQuestions;

    dispatch({ type: 'SET_TYPING', payload: true });

    typingTimeoutRef.current = setTimeout(() => {
      dispatch({ type: 'SET_TYPING', payload: false });

      let botResponseText = '';
      if (isLast) {
        botResponseText = t(flow.recommendationKey);
        trackEvent('assistant_completed', {
          assistant_mode: sourceMode,
          flow_version: 'v1',
          locale: i18n.language,
          objective: currentObjective,
          persona: flow.persona,
          refinement: value,
        });
      } else {
        const nextQ = questions[nextIndex];
        botResponseText = t(nextQ.messageKey);
      }

      dispatch({
        type: 'ANSWER_QUESTION',
        payload: {
          questionId,
          optionId,
          value,
          userMessageText,
          botResponseText,
          isLast,
        },
      });

      if (!isLast) {
        const nextQ = questions[nextIndex];
        dispatch({
          type: 'ADD_MESSAGE',
          payload: {
            id: `bot-q-${Date.now()}`,
            sender: 'bot',
            text: t(nextQ.messageKey),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            optionsPrompt: {
              questionId: nextQ.id,
              options: nextQ.options,
            },
          },
        });
      }
    }, getAssistantTypingDelay('context'));
  }, [sourceMode, i18n.language, maxContextQuestions, t, clearTypingTimeout]);

  const handleSendFreeText = useCallback((text: string) => {
    if (!text.trim() || stateRef.current?.isTyping) return;
    clearTypingTimeout();

    const textTyped = text.trim();
    const matchedFlow = detectObjectiveFromText(textTyped);

    trackEvent('assistant_text_submitted', {
      assistant_mode: sourceMode,
      flow_version: 'v1',
      locale: i18n.language,
      matched_intent: matchedFlow?.objective ?? 'generic',
      message_length: textTyped.length,
    });

    const userMsg: AssistantMessage = {
      id: `user-text-${Date.now()}`,
      sender: 'user',
      text: textTyped,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    dispatch({ type: 'ADD_MESSAGE', payload: userMsg });
    dispatch({ type: 'SET_TYPING', payload: true });

    typingTimeoutRef.current = setTimeout(() => {
      dispatch({ type: 'SET_TYPING', payload: false });

      if (matchedFlow) {
        const questions = matchedFlow.contextQuestions;
        const hasQuestions = questions && questions.length > 0 && maxContextQuestions > 0;
        const nextQuestion = hasQuestions ? questions[0] : undefined;

        dispatch({
          type: 'SET_OBJECTIVE',
          payload: {
            objective: matchedFlow.objective,
            persona: matchedFlow.persona,
            userMessageText: textTyped,
            botResponseText: t(matchedFlow.responseKey),
            questionId: nextQuestion?.id,
            options: nextQuestion ? nextQuestion.options : undefined,
            skipUserMessage: true,
          },
        });
      } else {
        const fallbackFlow = ASSISTANT_FLOWS.geral;
        const questions = fallbackFlow.contextQuestions;
        const hasQuestions = questions && questions.length > 0 && maxContextQuestions > 0;
        const nextQuestion = hasQuestions ? questions[0] : undefined;

        dispatch({
          type: 'SET_OBJECTIVE',
          payload: {
            objective: 'geral',
            persona: null,
            userMessageText: textTyped,
            botResponseText: t('assistant.errors.unrecognizedText'),
            questionId: nextQuestion?.id,
            options: nextQuestion ? nextQuestion.options : undefined,
            skipUserMessage: true,
          },
        });
      }
    }, getAssistantTypingDelay('freeText'));
  }, [sourceMode, i18n.language, maxContextQuestions, t, clearTypingTimeout]);

  const handleResetFlow = useCallback(() => {
    const previousState = stateRef.current;
    trackEvent('assistant_restarted', {
      assistant_mode: sourceMode,
      flow_version: 'v1',
      locale: i18n.language,
      previous_status: previousState.status,
      previous_objective: previousState.context.objective,
      persona: previousState.context.persona,
      current_question_index: previousState.currentQuestionIndex,
      source_route: typeof window !== 'undefined' ? window.location.pathname : '',
    });
    clearTypingTimeout();
    clearAssistantSession();
    dispatch({
      type: 'RESET_FLOW',
      payload: {
        welcomeMessage: welcomeMessage(),
        sourceMode,
      },
    });
  }, [sourceMode, i18n.language, welcomeMessage, clearTypingTimeout]);

  return {
    state,
    handleSelectObjective,
    handleAnswerQuestion,
    handleSendFreeText,
    handleResetFlow,
  };
}
