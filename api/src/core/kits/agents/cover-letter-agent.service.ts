import { Injectable, BadRequestException } from '@nestjs/common';
import { AiGatewayService } from '../../../infrastructure/ai/ai-gateway.service';
import { MaterialType } from '../catalog/plan.catalog';
import { AntiHallucinationValidator } from '../anti-hallucination.validator';
import type { AgentInput, CoverLetterOutput } from '../interfaces/agent-output.interfaces';
import { generateAgentJson } from './agent-utils';

@Injectable()
export class CoverLetterAgentService { constructor(private readonly gateway: AiGatewayService, private readonly validator: AntiHallucinationValidator) {}
  async generate(input: AgentInput): Promise<CoverLetterOutput> { const raw = await generateAgentJson(this.gateway, input, 'Gere carta de apresentação profissional em pt-BR com subject, body e tone.', 'optimize'); const value = raw as Partial<CoverLetterOutput>; const output = { subject: typeof value.subject === 'string' ? value.subject : 'Candidatura profissional', body: typeof value.body === 'string' ? value.body : '', tone: typeof value.tone === 'string' ? value.tone : 'profissional' }; const check = this.validator.validate(output, input.candidateData, MaterialType.COVER_LETTER, { jobDescription: input.jobDescription ?? '' }); if (!check.valid) throw new BadRequestException(`Anti-hallucination validation failed: ${check.violations.join('; ')}`); return output; }
}
