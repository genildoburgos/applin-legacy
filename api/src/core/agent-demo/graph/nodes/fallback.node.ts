import type { GraphNode } from '../../../../infrastructure/agent-graph';
import type { AgentDemoState } from '../agent-demo.state';

const FALLBACK_REPLY =
  'Não consegui entender seu pedido com segurança. Vou encaminhar para um atendente humano.';

export function createFallbackNode(): GraphNode<AgentDemoState> {
  return () => ({ context: FALLBACK_REPLY, shouldHandoff: true });
}
