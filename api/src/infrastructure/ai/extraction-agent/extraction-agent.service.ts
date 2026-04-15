import { Injectable, Logger } from '@nestjs/common';
import { AiGatewayService } from '../ai-gateway.service';
import type { AtsResumeData, ExtractCvInput, ExtractCvOutput } from './extract-cv.types';
import {
  collectMissingAtsFieldHints,
  normalizeAtsResumeData,
} from '../../../common/shared/resume-data-normalize';

/** Prompt do extrator Gemini — schema ATS Harvard (JSON plano no raiz). */
const EXTRACTOR_SYSTEM_PROMPT = `Você é um extrator de currículos para ATS.
Sua única tarefa é converter o conteúdo do PDF em um ÚNICO objeto JSON válido no nível raiz.

Formato obrigatório (plano, sem wrapper):
- NÃO use a chave "resume_data" nem qualquer envelope extra
- O JSON raiz deve conter: template_key, lang, name, title, email, phone_e164, phone_display, location, linkedin_url, github_url, website_url, summary, skills, experience, education, certifications, projects, languages
- template_key deve ser um dos valores: harvard | linkedin | professional | minimalist | minimalist-free | modern (use "harvard" como padrão se não houver indicativo no documento)
- lang deve ser "pt", "en" ou "es" conforme o idioma principal do documento
- skills, projects, experience, education, certifications, languages são arrays (use [] se vazio)
- Em projects, "stack" é SEMPRE um array de strings (tecnologias), nunca uma única string
- Em experience use start_date e end_date (strings; use "" se desconhecido; "Present" ou "Atual" se aplicável)
- Em education use degree, institution, location (opcional), start_date, end_date, description (opcional)
- Retorne apenas JSON (sem markdown, sem explicação)
- Não invente dados
- Se não houver informação: use "" para campo simples e [] para listas
- Preserve idioma original do conteúdo
- URLs devem começar com https:// quando existirem

OBRIGATÓRIO: Não altere o nome das chaves, não use arrays planos para skills ou idiomas, não use formatação markdown (como ** ou *).
{
  "template_key": "harvard",
  "lang": "pt",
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
  "experience": [ { "role": "string", "company": "string", "location": "string", "start_date": "string", "end_date": "string", "bullets": ["string"] } ],
  "education": [ { "degree": "string", "institution": "string", "location": "string", "start_date": "string", "end_date": "string", "description": "string" } ],
  "certifications": [ { "name": "string", "issuer": "string", "date": "string" } ],
  "projects": [ { "title": "string", "stack": ["string", "string"], "bullets": ["string"], "links": [ { "label": "string", "url": "string" } ] } ],
  "languages": [ { "name": "string", "level": "string", "note": "string" } ]
}`;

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

    const userPrompt = `${languageLine}Texto extraído do PDF:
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
      'website_url',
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
