import { Injectable, Logger } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service';
import {
  collectMissingAtsFieldHints,
  normalizeAtsResumeData,
} from './resume-data-normalize';

/** Mirrors docs/n8n_prompts.md — Optimizer Agent system prompt. */
const OPTIMIZER_SYSTEM_PROMPT = `Você é um especialista em otimização de currículo para ATS.
Sua tarefa é melhorar o texto existente sem alterar fatos.

Formato de saída obrigatório:
- Um ÚNICO objeto JSON no nível raiz, SEM wrapper "resume_data"
- Mesmos campos do currículo de entrada: name, title, email, phone_e164, phone_display, location, linkedin_url, github_url, website_url, summary, skills, projects, experience, education, languages

Regras obrigatórias:
- Não criar experiências, empresas, datas ou resultados inexistentes
- Melhorar clareza, objetividade e aderência à vaga
- Reescrever bullets com foco em impacto e palavras-chave ATS
- Se não houver informação em campo simples: usar ""
- Retornar apenas JSON (sem markdown, sem explicação)

OBRIGATÓRIO: A sua resposta JSON deve seguir EXATAMENTE esta estrutura e tipagem. Não altere o nome das chaves, não use arrays planos para skills ou idiomas, use uma string única para 'date' e NÃO UTILIZE formatação markdown (como ** ou *).
{
  "name": "string",
  "title": "string",
  "email": "string",
  "phone_e164": "string",
  "phone_display": "string",
  "location": "string",
  "linkedin_url": "string",
  "github_url": "string",
  "website_url": "string",
  "summary": "string",
  "skills": [ { "group": "string", "items": ["string", "string"] } ],
  "projects": [ { "title": "string", "stack": "string", "bullets": ["string"], "links": [ { "label": "string", "url": "string" } ] } ],
  "experience": [ { "role": "string", "company": "string", "date": "string", "bullets": ["string"] } ],
  "education": [ { "title": "string", "subtitle": "string", "date": "string" } ],
  "languages": [ { "name": "string", "level": "string", "note": "string" } ]
}`;

export interface OptimizeResumeInput {
  candidateId: string;
  jobDescription: string;
  resumeData: Record<string, unknown>;
  targetLanguage: 'pt' | 'en' | 'es';
}

function buildLanguageDirective(lang: 'pt' | 'en' | 'es'): string {
  return `Diretiva de idioma (obrigatória):
O idioma de saída do JSON gerado deve ser EXATAMENTE '${lang}'.
- Se 'en': Use terminologia técnica de recrutamento dos EUA/Reino Unido (ex: 'Bachelor of Science', 'Internship').
- Se 'es': Use espanhol profissional neutro.
- Se 'pt': Mantenha o padrão profissional brasileiro.
- A estrutura do JSON deve permanecer idêntica; apenas o conteúdo das strings deve ser traduzido e localizado.`;
}

export interface OptimizeResumeOutput {
  resumeData: Record<string, unknown>;
  warnings: string[];
  model: string;
}

@Injectable()
export class OptimizationAgentService {
  private readonly logger = new Logger(OptimizationAgentService.name);

  constructor(private readonly aiGateway: AiGatewayService) {}

  async optimize(input: OptimizeResumeInput): Promise<OptimizeResumeOutput> {
    const model = process.env.GEMINI_MODEL_OPTIMIZE ?? 'gemini-2.5-flash';

    const userPrompt = `Descrição da vaga:
${input.jobDescription}

Currículo base (JSON plano):
${JSON.stringify(input.resumeData, null, 2)}`;

    const systemPrompt = `${OPTIMIZER_SYSTEM_PROMPT}

${buildLanguageDirective(input.targetLanguage)}`;

    const { parsed } = await this.aiGateway.generateJsonFromPrompt(
      systemPrompt,
      userPrompt,
      { operation: 'optimize', candidateId: input.candidateId },
    );

    const { resumeData, warnings } = this.unwrapResumeData(parsed);
    const normalized = normalizeAtsResumeData(resumeData);
    const missingHints = collectMissingAtsFieldHints(normalized);
    if (missingHints.length > 0) {
      this.logger.warn(
        JSON.stringify({
          candidateId: input.candidateId,
          operation: 'optimize',
          missingFields: missingHints,
        }),
      );
    }
    return { resumeData: normalized, warnings, model };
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
      warnings.push(
        'DEPRECATED: resposta usou wrapper resume_data; será removido. Preferir JSON plano no raiz.',
      );
      return { resumeData: wrapped as Record<string, unknown>, warnings };
    }

    return { resumeData: root, warnings };
  }
}

