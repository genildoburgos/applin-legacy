import { Injectable } from '@nestjs/common';
import { AiGatewayService } from '../../../infrastructure/ai/ai-gateway.service';
import type { AgentInput, ApplicationMaterialsOutput, ApplicationTextsOutput } from '../interfaces/agent-output.interfaces';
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

  async generateBundle(input: AgentInput): Promise<ApplicationMaterialsOutput> {
    const raw = await generateAgentJson(
      this.gateway,
      input,
      'Gere os materiais de candidatura em um único JSON: whatsappMessage (máximo 1000 caracteres), emailSubject, emailBody e coverLetter com subject, body e tone. Não invente fatos.',
      'optimize',
    );
    const value = raw as Partial<ApplicationMaterialsOutput>;
    const coverLetter = value.coverLetter && typeof value.coverLetter === 'object'
      ? value.coverLetter as Partial<ApplicationMaterialsOutput['coverLetter']>
      : {};
    return {
      whatsappMessage: typeof value.whatsappMessage === 'string' ? value.whatsappMessage.slice(0, 1000) : '',
      emailSubject: typeof value.emailSubject === 'string' ? value.emailSubject : '',
      emailBody: typeof value.emailBody === 'string' ? value.emailBody : '',
      coverLetter: {
        subject: typeof coverLetter.subject === 'string' ? coverLetter.subject : 'Candidatura profissional',
        body: typeof coverLetter.body === 'string' ? coverLetter.body : '',
        tone: typeof coverLetter.tone === 'string' ? coverLetter.tone : 'profissional',
      },
    };
  }
}
