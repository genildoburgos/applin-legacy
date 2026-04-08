import { Injectable } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service';
import type { ExtractCvInput, ExtractCvOutput } from './extract-cv.types';

/** Mirrors docs/n8n_prompts.md — Extractor Agent system prompt. */
const EXTRACTOR_SYSTEM_PROMPT = `Você é um extrator de currículos para ATS.
Sua única tarefa é converter o conteúdo do PDF em JSON válido.

Regras obrigatórias:
- Retorne apenas JSON (sem markdown, sem explicação)
- Não invente dados
- Se não houver informação: use "" para campo simples e [] para listas
- Preserve idioma original do conteúdo
- URLs devem começar com https:// quando existirem
- Mantenha exatamente a estrutura solicitada`;

@Injectable()
export class ExtractionAgentService {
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

    return {
      resumeData,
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
      return { resumeData: wrapped as Record<string, unknown>, warnings };
    }

    warnings.push(
      'Missing resume_data wrapper; using root object as resume data (compat).',
    );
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
