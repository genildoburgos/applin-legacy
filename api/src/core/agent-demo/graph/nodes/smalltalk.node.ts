import type { GraphNode } from '../../../../infrastructure/agent-graph';
import type { AgentDemoState } from '../agent-demo.state';

const SMALLTALK_REPLY =
  'Olá! Sou o assistente de suporte. Posso ajudar com dúvidas sobre o produto — o que você precisa?';

export function createSmalltalkNode(): GraphNode<AgentDemoState> {
  return () => ({ context: SMALLTALK_REPLY, shouldHandoff: false });
}
