import { BadRequestException } from '@nestjs/common';
import { AiGatewayService } from '../../../infrastructure/ai/ai-gateway.service';
import type { AgentInput } from '../interfaces/agent-output.interfaces';

export async function generateAgentJson(gateway: AiGatewayService, input: AgentInput, instruction: string, operation: 'analysis' | 'optimize'): Promise<unknown> {
  const result = await gateway.generateJsonFromPrompt(`Você é um agente de carreira. ${instruction} Nunca invente fatos sobre o candidato. Responda somente JSON válido.`, JSON.stringify(input), { operation, candidateId: input.candidateId });
  if (!result.parsed || typeof result.parsed !== 'object') throw new BadRequestException('AI agent returned invalid JSON');
  return result.parsed;
}
