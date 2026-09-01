import { Logger } from '@nestjs/common';
import type { AiGatewayService } from '../../../../infrastructure/ai/ai-gateway.service';
import type { GraphNode } from '../../../../infrastructure/agent-graph';
import type { AgentDemoState } from '../agent-demo.state';

const logger = new Logger('AgentDemo:faq');

const FAQ_SYSTEM_PROMPT = `Você é um agente de suporte que responde dúvidas de forma objetiva.
Responda em PT-BR, em no máximo 3 frases, apenas com base no contexto confiável fornecido.
Se não souber ou o contexto não for suficiente, diga que vai encaminhar para um atendente.
Responda SOMENTE com JSON válido no formato:
{"resposta":"texto","encaminhar":boolean}`;

export function createFaqNode(ai: AiGatewayService): GraphNode<AgentDemoState> {
  return async (state) => {
    try {
      const { parsed, modelUsed } = await ai.generateJsonFromPrompt(
        FAQ_SYSTEM_PROMPT,
        `Pergunta:\n${state.question}`,
        { operation: 'analysis' },
      );

      const parsedObject = (parsed ?? {}) as Record<string, unknown>;
      const answer = typeof parsedObject.resposta === 'string' ? parsedObject.resposta : '';
      const shouldHandoff = parsedObject.encaminhar === true;

      logger.log(JSON.stringify({ node: 'faq', shouldHandoff, modelUsed }));
      return { context: answer, shouldHandoff, modelUsed };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.warn(JSON.stringify({ node: 'faq', status: 'error', message }));
      return {
        context: 'Tive um problema para responder. Vou encaminhar você para um atendente.',
        shouldHandoff: true,
      };
    }
  };
}
