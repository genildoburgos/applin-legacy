import { Logger } from '@nestjs/common';
import type { AiGatewayService } from '../../../../infrastructure/ai/ai-gateway.service';
import type { GraphNode } from '../../../../infrastructure/agent-graph';
import type { AgentDemoState, AgentIntent } from '../agent-demo.state';

const logger = new Logger('AgentDemo:classify');

const CLASSIFY_SYSTEM_PROMPT = `Você é um classificador de intenção de um assistente de suporte.
Classifique a mensagem do usuário em UMA das intenções abaixo e responda SOMENTE com JSON válido.

Intenções possíveis:
- "faq": pergunta objetiva sobre o produto, funcionalidades, preços, como fazer algo.
- "smalltalk": saudação, agradecimento, conversa casual sem pedido concreto.
- "unknown": não se encaixa nas anteriores ou é ambíguo/fora de escopo.

Formato de resposta (exatamente estas chaves):
{"intent":"faq"|"smalltalk"|"unknown","confidence":number entre 0 e 1,"reasoning":"frase curta"}`;

const VALID_INTENTS: readonly AgentIntent[] = ['faq', 'smalltalk', 'unknown'];

function toIntent(value: unknown): AgentIntent {
  return VALID_INTENTS.includes(value as AgentIntent) ? (value as AgentIntent) : 'unknown';
}

function toConfidence(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(1, Math.max(0, value))
    : 0;
}

export function createClassifyNode(ai: AiGatewayService): GraphNode<AgentDemoState> {
  return async (state) => {
    if (!state.question?.trim()) {
      return { intent: 'unknown', confidence: 0, reasoning: 'empty question' };
    }

    try {
      const { parsed } = await ai.generateJsonFromPrompt(
        CLASSIFY_SYSTEM_PROMPT,
        `Mensagem do usuário:\n${state.question}`,
        { operation: 'analysis' },
      );

      const parsedObject = (parsed ?? {}) as Record<string, unknown>;
      const intent = toIntent(parsedObject.intent);
      const confidence = toConfidence(parsedObject.confidence);
      const reasoning =
        typeof parsedObject.reasoning === 'string' ? parsedObject.reasoning : '';

      logger.log(JSON.stringify({ node: 'classify', intent, confidence }));
      return { intent, confidence, reasoning };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.warn(JSON.stringify({ node: 'classify', status: 'error', message }));
      return { intent: 'unknown', confidence: 0, reasoning: 'classification failed' };
    }
  };
}
