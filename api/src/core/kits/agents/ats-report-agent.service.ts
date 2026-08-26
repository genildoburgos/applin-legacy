import { Injectable, BadRequestException } from '@nestjs/common';
import { AiGatewayService } from '../../../infrastructure/ai/ai-gateway.service';
import { MaterialType } from '../catalog/plan.catalog';
import { AntiHallucinationValidator } from '../anti-hallucination.validator';
import type { AgentInput, AtsReportOutput } from '../interfaces/agent-output.interfaces';
import { generateAgentJson } from './agent-utils';

@Injectable()
export class AtsReportAgentService {
  constructor(private readonly gateway: AiGatewayService, private readonly validator: AntiHallucinationValidator) {}
  async generate(input: AgentInput): Promise<AtsReportOutput> { const raw = await generateAgentJson(this.gateway, input, 'Gere alinhamento ATS de 0 a 100, keywords, strengths, attentionPoints e recommendations. Sem vaga, faça análise genérica.', 'analysis'); const output = raw as Partial<AtsReportOutput>; const result: AtsReportOutput = { alignmentScore: Math.max(0, Math.min(100, Number(output.alignmentScore) || 0)), keywords: this.strings(output.keywords), strengths: this.strings(output.strengths), attentionPoints: this.strings(output.attentionPoints), recommendations: this.strings(output.recommendations) }; this.assertValid(result, input); return result; }
  private strings(value: unknown): string[] { return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []; }
  private assertValid(output: AtsReportOutput, input: AgentInput): void { const check = this.validator.validate(output, input.candidateData, MaterialType.COMPATIBILITY_REPORT, { jobDescription: input.jobDescription ?? '' }); if (!check.valid) throw new BadRequestException(`Anti-hallucination validation failed: ${check.violations.join('; ')}`); }
}
