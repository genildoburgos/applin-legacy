import { Injectable } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service';

/** Mirrors docs/n8n_prompts.md — Optimizer Agent system prompt. */
const OPTIMIZER_SYSTEM_PROMPT = `Você é um especialista em otimização de currículo para ATS.
Sua tarefa é melhorar o texto existente sem alterar fatos.

Regras obrigatórias:
- Não criar experiências, empresas, datas ou resultados inexistentes
- Melhorar clareza, objetividade e aderência à vaga
- Reescrever bullets com foco em impacto e palavras-chave ATS
- Manter os mesmos campos e a mesma estrutura JSON
- Se não houver informação em campo simples: usar ""
- Retornar apenas JSON (sem markdown, sem explicação)`;

export interface OptimizeResumeInput {
  candidateId: string;
  jobDescription: string;
  resumeData: Record<string, unknown>;
}

export interface OptimizeResumeOutput {
  resumeData: Record<string, unknown>;
  warnings: string[];
  model: string;
}

@Injectable()
export class OptimizationAgentService {
  constructor(private readonly aiGateway: AiGatewayService) {}

  async optimize(input: OptimizeResumeInput): Promise<OptimizeResumeOutput> {
    const model = process.env.GEMINI_MODEL_OPTIMIZE ?? 'gemini-2.5-flash';

    const userPrompt = `Descrição da vaga:
${input.jobDescription}

Currículo base:
${JSON.stringify({ resume_data: input.resumeData }, null, 2)}`;

    const { parsed } = await this.aiGateway.generateJsonFromPrompt(
      OPTIMIZER_SYSTEM_PROMPT,
      userPrompt,
      { operation: 'optimize', candidateId: input.candidateId },
    );

    const { resumeData, warnings } = this.unwrapResumeData(parsed);
    return { resumeData, warnings, model };
  }

  private unwrapResumeData(parsed: unknown): {
    resumeData: Record<string, unknown>;
    warnings: string[];
  } {
    const warnings: string[] = [];
    if (!parsed || typeof parsed !== 'object') {
      return {
        resumeData: {},
        warnings: ['Root JSON is not an object; returning empty resume data'],
      };
    }

    const root = parsed as Record<string, unknown>;
    const wrapped = root.resume_data;
    if (wrapped && typeof wrapped === 'object' && !Array.isArray(wrapped)) {
      return { resumeData: wrapped as Record<string, unknown>, warnings };
    }

    warnings.push(
      'Missing resume_data wrapper; using root object as resume data (compat).',
    );
    return { resumeData: root, warnings };
  }
}

