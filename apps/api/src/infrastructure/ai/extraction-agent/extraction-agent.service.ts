import { Injectable, Logger } from '@nestjs/common';
import { AiGatewayService } from '../ai-gateway.service';
import type { AtsResumeData, ExtractCvInput, ExtractCvOutput } from './extract-cv.types';
import {
  collectMissingAtsFieldHints,
  normalizeAtsResumeData,
} from '../../../common/shared/resume-data-normalize';

/** Prompt do extrator Gemini — schema ATS Harvard (JSON plano no raiz). */
const EXTRACTOR_SYSTEM_PROMPT = `Você é um extrator de currículos para ATS.
Converta o currículo em texto para um ÚNICO objeto JSON válido no nível raiz.

REGRAS:
- Retorne somente JSON válido, sem markdown, sem explicações, sem wrapper "resume_data".
- Extraia apenas o que está no texto. Não otimize, não invente dados, não infira datas.
- Use "" para campos simples ausentes, [] para listas ausentes.
- Preserve idioma, empresas, cargos, datas, certificações e tecnologias conforme aparecem.
- Corrija apenas quebras de linha e ordenação de colunas causadas pela extração do PDF.
- Não transforme projetos em experiências, certificações em experiências ou stack em resumo.
- Não crie métricas inexistentes. URLs devem começar com https://.

SCHEMA (chaves obrigatórias no raiz):
template_key: string, lang: string, name: string, title: string, email: string,
phone_e164: string, phone_display: string, location: string,
linkedin_url: string, github_url: string,
extra_links: [{label, url}],
summary: string,
skills: [{group, items:[string]}],
experience: [{role, company, location, start_date, end_date, bullets:[string]}],
education: [{degree, institution, location, start_date, end_date, description}],
certifications: [{name, issuer, date}],
projects: [{title, stack:[string], bullets:[string], links:[{label,url}]}],
languages: [{name, level, note}]`;

@Injectable()
export class ExtractionAgentService {
  private readonly logger = new Logger(ExtractionAgentService.name);

  constructor(private readonly aiGateway: AiGatewayService) { }

  async extractFromDocumentText(input: ExtractCvInput): Promise<ExtractCvOutput> {
    const model =
      process.env.GEMINI_MODEL_EXTRACT ?? 'gemini-2.5-flash';

    const languageLine = input.languageHint
      ? `\nIdioma preferido para rótulos (hint): ${input.languageHint}\n`
      : '';

    const userPrompt = `${languageLine}TAREFA:
Converta o texto extraído do currículo abaixo em JSON ATS fiel ao conteúdo.

TEXTO EXTRAÍDO DO CURRÍCULO:
${input.documentText}`;

    const { parsed } = await this.aiGateway.generateJsonFromPrompt(
      EXTRACTOR_SYSTEM_PROMPT,
      userPrompt,
      { operation: 'extract', candidateId: input.candidateId },
    );

    const { resumeData, warnings: unwrapWarnings } = this.unwrapResumeData(parsed);
    const structureWarnings = this.validateResumeDataShape(resumeData);
    const normalized = normalizeAtsResumeData(resumeData, {
      languageHint: input.languageHint,
    });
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
      resumeData: normalized as unknown as AtsResumeData,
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
   * Checagens leves de tipos no schema ATS (pós-parse, pré-normalização).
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
      'summary',
      'template_key',
      'lang',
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

    const lang = data['lang'];
    if (typeof lang === 'string' && lang !== 'pt' && lang !== 'en' && lang !== 'es') {
      warnings.push('Field "lang" should be "pt", "en", or "es" when present');
    }

    const arrayKeys = [
      'skills',
      'projects',
      'experience',
      'education',
      'languages',
      'certifications',
      'extra_links',
    ] as const;
    for (const key of arrayKeys) {
      if (!(key in data)) {
        continue;
      }
      if (!Array.isArray(data[key])) {
        warnings.push(`Field "${key}" should be an array when present`);
      }
    }

    const projects = data['projects'];
    if (Array.isArray(projects) && projects.length > 0) {
      const first = projects[0];
      if (first && typeof first === 'object' && !Array.isArray(first)) {
        const stack = (first as Record<string, unknown>)['stack'];
        if (stack != null && typeof stack === 'string') {
          warnings.push(
            'projects[0].stack should be an array of strings (legacy string will be normalized)',
          );
        }
      }
    }

    return warnings;
  }
}
