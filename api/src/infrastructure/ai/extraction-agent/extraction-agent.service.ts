import { Injectable, Logger } from '@nestjs/common';
import { AiGatewayService } from '../ai-gateway.service';
import type { ExtractCvInput, ExtractCvOutput } from './extract-cv.types';
import {
  collectMissingAtsFieldHints,
  normalizeAtsResumeData,
} from '../resume-data-normalize';

/** Mirrors docs/n8n_prompts.md — Extractor Agent system prompt. */
const EXTRACTOR_SYSTEM_PROMPT = `Você é um extrator de currículos para ATS.
Sua única tarefa é converter o conteúdo do PDF em um ÚNICO objeto JSON válido no nível raiz.

Formato obrigatório (plano, sem wrapper):
- NÃO use a chave "resume_data" nem qualquer envelope extra
- O JSON raiz deve conter diretamente os campos: name, title, email, phone_e164, phone_display, location, linkedin_url, github_url, website_url, summary, skills, projects, experience, education, languages
- skills, projects, experience, education, languages são arrays (use [] se vazio)
- Retorne apenas JSON (sem markdown, sem explicação)
- Não invente dados
- Se não houver informação: use "" para campo simples e [] para listas
- Preserve idioma original do conteúdo
- URLs devem começar com https:// quando existirem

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

@Injectable()
export class ExtractionAgentService {
  private readonly logger = new Logger(ExtractionAgentService.name);

  constructor(private readonly aiGateway: AiGatewayService) {}

  async extractFromDocumentText(input: ExtractCvInput): Promise<ExtractCvOutput> {
    const model =
      process.env.GEMINI_MODEL_EXTRACT ?? 'gemini-2.5-flash';

    const languageLine = input.languageHint
      ? `\nIdioma preferido para rótulos (hint): ${input.languageHint}\n`
      : '';

    const userPrompt = `${languageLine}Texto extraído do PDF:
${input.documentText}`;

    const { parsed } = await this.aiGateway.generateJsonFromPrompt(
      EXTRACTOR_SYSTEM_PROMPT,
      userPrompt,
      { operation: 'extract', candidateId: input.candidateId },
    );

    const { resumeData, warnings: unwrapWarnings } = this.unwrapResumeData(parsed);
    const structureWarnings = this.validateResumeDataShape(resumeData);
    const normalized = normalizeAtsResumeData(resumeData);
    const missingHints = collectMissingAtsFieldHints(normalized);
    if (missingHints.length > 0) {
      this.logger.warn(
        JSON.stringify({
          candidateId: input.candidateId,
          operation: 'extract',
          missingFields: missingHints,
        }),
      );
    }

    return {
      resumeData: normalized,
      warnings: [...unwrapWarnings, ...structureWarnings],
      model,
    };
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

  /**
   * Minimal structural checks for ATS schema (docs/n8n_payloads.md).
   */
  private validateResumeDataShape(data: Record<string, unknown>): string[] {
    const warnings: string[] = [];
    const stringKeys = [
      'name',
      'title',
      'email',
      'phone_e164',
      'phone_display',
      'location',
      'linkedin_url',
      'github_url',
      'website_url',
      'summary',
    ] as const;

    for (const key of stringKeys) {
      if (!(key in data)) {
        continue;
      }
      const v = data[key];
      if (v != null && typeof v !== 'string') {
        warnings.push(`Field "${key}" should be a string when present`);
      }
    }

    const arrayKeys = ['skills', 'projects', 'experience', 'education', 'languages'] as const;
    for (const key of arrayKeys) {
      if (!(key in data)) {
        continue;
      }
      if (!Array.isArray(data[key])) {
        warnings.push(`Field "${key}" should be an array when present`);
      }
    }

    return warnings;
  }
}
