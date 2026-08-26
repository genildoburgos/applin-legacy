import { Injectable } from '@nestjs/common';
import { AiGatewayService } from '../../../infrastructure/ai/ai-gateway.service';
import type { AgentInput, ApplicationTextsOutput } from '../interfaces/agent-output.interfaces';
import { generateAgentJson } from './agent-utils';

@Injectable()
export class ApplicationTextsAgentService {
  constructor(private readonly gateway: AiGatewayService) {}

  async generate(input: AgentInput): Promise<ApplicationTextsOutput> {
    const raw = await generateAgentJson(this.gateway, input, 'Gere whatsappMessage concisa de no máximo 1000 caracteres, emailSubject e emailBody profissionais.', 'optimize');
    const value = raw as Partial<ApplicationTextsOutput>;
    return {
      whatsappMessage: typeof value.whatsappMessage === 'string' ? value.whatsappMessage.slice(0, 1000) : '',
      emailSubject: typeof value.emailSubject === 'string' ? value.emailSubject : '',
      emailBody: typeof value.emailBody === 'string' ? value.emailBody : '',
    };
  }
}
