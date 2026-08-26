import { Injectable } from '@nestjs/common';
import { AiGatewayService } from '../../../infrastructure/ai/ai-gateway.service';
import type { AgentInput, AtsReportOutput } from '../interfaces/agent-output.interfaces';
import { generateAgentJson } from './agent-utils';

@Injectable()
export class AtsReportAgentService {
  constructor(private readonly gateway: AiGatewayService) {}

  async generate(input: AgentInput): Promise<AtsReportOutput> {
    const raw = await generateAgentJson(this.gateway, input, 'Gere alinhamento ATS de 0 a 100, keywords, strengths, attentionPoints e recommendations. Sem vaga, faça análise genérica.', 'analysis');
    const output = raw as Partial<AtsReportOutput>;
    return {
      alignmentScore: Math.max(0, Math.min(100, Number(output.alignmentScore) || 0)),
      keywords: this.strings(output.keywords),
      strengths: this.strings(output.strengths),
      attentionPoints: this.strings(output.attentionPoints),
      recommendations: this.strings(output.recommendations),
    };
  }

  private strings(value: unknown): string[] {
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
  }
}
