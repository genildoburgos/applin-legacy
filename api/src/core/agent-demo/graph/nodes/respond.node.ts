import type { GraphNode } from '../../../../infrastructure/agent-graph';
import type { AgentDemoState } from '../agent-demo.state';

const EMPTY_ANSWER_FALLBACK =
  'Desculpe, não consegui gerar uma resposta. Tente reformular sua pergunta.';

export function createRespondNode(): GraphNode<AgentDemoState> {
  return (state) => ({ answer: state.context?.trim() || EMPTY_ANSWER_FALLBACK });
}
