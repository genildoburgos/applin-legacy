import type { AiGatewayService } from '../../../infrastructure/ai/ai-gateway.service';
import {
  END,
  START,
  StateGraph,
  type CompiledGraph,
} from '../../../infrastructure/agent-graph';
import type { AgentDemoState } from './agent-demo.state';
import { createClassifyNode } from './nodes/classify.node';
import { createFaqNode } from './nodes/faq.node';
import { createSmalltalkNode } from './nodes/smalltalk.node';
import { createFallbackNode } from './nodes/fallback.node';
import { createRespondNode } from './nodes/respond.node';

export function buildAgentDemoGraph(ai: AiGatewayService): CompiledGraph<AgentDemoState> {
  return new StateGraph<AgentDemoState>()
    .addNode('classify', createClassifyNode(ai))
    .addNode('faq', createFaqNode(ai))
    .addNode('smalltalk', createSmalltalkNode())
    .addNode('fallback', createFallbackNode())
    .addNode('respond', createRespondNode())
    .addEdge(START, 'classify')
    .addConditionalEdges('classify', (state) => state.intent ?? 'unknown', {
      faq: 'faq',
      smalltalk: 'smalltalk',
      unknown: 'fallback',
    })
    .addEdge('faq', 'respond')
    .addEdge('smalltalk', 'respond')
    .addEdge('fallback', 'respond')
    .addEdge('respond', END)
    .compile();
}
