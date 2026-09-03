import { Injectable, OnModuleInit } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AiGatewayService } from '../../infrastructure/ai/ai-gateway.service';
import type { CompiledGraph } from '../../infrastructure/agent-graph';
import { buildAgentDemoGraph } from './graph/agent-demo.graph';
import type { AgentDemoState } from './graph/agent-demo.state';
import type { AgentResponseDto } from './dto/agent-response.dto';

@Injectable()
export class AgentDemoService implements OnModuleInit {
  private graph!: CompiledGraph<AgentDemoState>;

  constructor(private readonly ai: AiGatewayService) {}

  onModuleInit(): void {
    this.graph = buildAgentDemoGraph(this.ai);
  }

  async ask(question: string, conversationId: string = randomUUID(), channel: 'app' | 'whatsapp' | 'api' = 'app'): Promise<AgentResponseDto> {
    const initialState: AgentDemoState = {
      conversationId,
      channel,
      question,
    };
    const finalState = await this.graph.invoke(initialState);

    return {
      answer: finalState.answer ?? '',
      intent: finalState.intent ?? 'unknown',
      confidence: finalState.confidence ?? 0,
      shouldHandoff: finalState.shouldHandoff ?? false,
      modelUsed: finalState.modelUsed,
    };
  }
}
