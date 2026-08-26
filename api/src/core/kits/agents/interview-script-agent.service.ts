import { Injectable, BadRequestException } from '@nestjs/common';
import { AiGatewayService } from '../../../infrastructure/ai/ai-gateway.service';
import { MaterialType } from '../catalog/plan.catalog';
import { AntiHallucinationValidator } from '../anti-hallucination.validator';
import type { AgentInput, InterviewScriptOutput } from '../interfaces/agent-output.interfaces';
import { generateAgentJson } from './agent-utils';

@Injectable()
export class InterviewScriptAgentService { constructor(private readonly gateway: AiGatewayService, private readonly validator: AntiHallucinationValidator) {}
  async generate(input: AgentInput): Promise<InterviewScriptOutput> { const raw = await generateAgentJson(this.gateway, input, 'Gere 5 a 10 questions com suggestedAnswer, 3 a 5 objections com counterArgument, pitch30s e pitch60s.', 'optimize'); const value = raw as Partial<InterviewScriptOutput>; const output: InterviewScriptOutput = { questions: Array.isArray(value.questions) ? value.questions.filter((item): item is { question: string; suggestedAnswer: string } => typeof item === 'object' && item !== null && typeof item.question === 'string' && typeof item.suggestedAnswer === 'string').slice(0, 10) : [], objections: Array.isArray(value.objections) ? value.objections.filter((item): item is { objection: string; counterArgument: string } => typeof item === 'object' && item !== null && typeof item.objection === 'string' && typeof item.counterArgument === 'string').slice(0, 5) : [], pitch30s: typeof value.pitch30s === 'string' ? value.pitch30s : '', pitch60s: typeof value.pitch60s === 'string' ? value.pitch60s : '' }; const check = this.validator.validate(output, input.candidateData, MaterialType.INTERVIEW_QUESTIONS, { jobDescription: input.jobDescription ?? '' }); if (!check.valid) throw new BadRequestException(`Anti-hallucination validation failed: ${check.violations.join('; ')}`); return output; }
}
