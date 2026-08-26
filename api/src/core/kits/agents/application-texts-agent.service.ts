import { Injectable, BadRequestException } from '@nestjs/common';
import { AiGatewayService } from '../../../infrastructure/ai/ai-gateway.service';
import { MaterialType } from '../catalog/plan.catalog';
import { AntiHallucinationValidator } from '../anti-hallucination.validator';
import type { AgentInput, ApplicationTextsOutput } from '../interfaces/agent-output.interfaces';
import { generateAgentJson } from './agent-utils';

@Injectable()
export class ApplicationTextsAgentService { constructor(private readonly gateway: AiGatewayService, private readonly validator: AntiHallucinationValidator) {}
  async generate(input: AgentInput): Promise<ApplicationTextsOutput> { const raw = await generateAgentJson(this.gateway, input, 'Gere whatsappMessage concisa de no máximo 1000 caracteres, emailSubject e emailBody profissionais.', 'optimize'); const value = raw as Partial<ApplicationTextsOutput>; const output = { whatsappMessage: typeof value.whatsappMessage === 'string' ? value.whatsappMessage.slice(0, 1000) : '', emailSubject: typeof value.emailSubject === 'string' ? value.emailSubject : '', emailBody: typeof value.emailBody === 'string' ? value.emailBody : '' }; const check = this.validator.validate(output, input.candidateData, MaterialType.WHATSAPP_MESSAGE, { jobDescription: input.jobDescription ?? '' }); if (!check.valid) throw new BadRequestException(`Anti-hallucination validation failed: ${check.violations.join('; ')}`); return output; }
}
