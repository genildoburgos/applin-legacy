import { Injectable, Logger } from '@nestjs/common';
import { AiGatewayService } from '../ai-gateway.service';
import type { AtsResumeData, ExtractCvInput, ExtractCvOutput } from './extract-cv.types';
import {
  collectMissingAtsFieldHints,
  normalizeAtsResumeData,
} from '../../../common/shared/resume-data-normalize';

/** Prompt do extrator Gemini — schema ATS Harvard (JSON plano no raiz). */
const EXTRACTOR_SYSTEM_PROMPT = `Você é um extrator de currículos para ATS.
Sua única tarefa é converter o conteúdo de um currículo em texto para um ÚNICO objeto JSON válido no nível raiz.

PRINCÍPIO MAIS IMPORTANTE:
Extraia informações presentes no texto. Não otimize, não reescreva com marketing e não invente dados.

REGRAS CRÍTICAS:
- Retorne somente JSON válido.
- Não use markdown.
- Não escreva explicações.
- Não use wrapper como "resume_data".
- O JSON raiz deve conter exatamente as chaves esperadas.
- Não altere o nome das chaves.
- Use "" para campos simples ausentes.
- Use [] para listas ausentes.
- Preserve o idioma principal do documento.
- Preserve empresas, cargos, datas, instituições, certificações e tecnologias conforme aparecem.
- Corrija apenas problemas óbvios de quebra de linha, espaçamento e ordenação causados pela extração do PDF.
- Se o texto vier fora de ordem por causa de colunas do PDF, reorganize pelo contexto das seções.
- Não transforme projetos em experiências profissionais.
- Não transforme certificações em experiências.
- Não transforme stack tecnológica em resumo.
- Não crie métricas que não existam.
- Não inferir datas ausentes.
- URLs devem começar com https:// quando existirem e forem URLs válidas.

FORMATO OBRIGATÓRIO:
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
  "extra_links": [
    {
      "label": "string",
      "url": "string"
    }
  ],
  "summary": "string",
  "skills": [
    {
      "group": "string",
      "items": ["string"]
    }
  ],
  "experience": [
    {
      "role": "string",
      "company": "string",
      "location": "string",
      "start_date": "string",
      "end_date": "string",
      "bullets": ["string"]
    }
  ],
  "education": [
    {
      "degree": "string",
      "institution": "string",
      "location": "string",
      "start_date": "string",
      "end_date": "string",
      "description": "string"
    }
  ],
  "certifications": [
    {
      "name": "string",
      "issuer": "string",
      "date": "string"
    }
  ],
  "projects": [
    {
      "title": "string",
      "stack": ["string"],
      "bullets": ["string"],
      "links": [
        {
          "label": "string",
          "url": "string"
        }
      ]
    }
  ],
  "languages": [
    {
      "name": "string",
      "level": "string",
      "note": "string"
    }
  ]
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

    const userPrompt = `${languageLine}TAREFA:
Converta o texto extraído do currículo abaixo em JSON ATS fiel ao conteúdo.

TEXTO EXTRAÍDO DO CURRÍCULO:
${input.documentText}

INSTRUÇÕES:
- Extraia apenas informações presentes no texto.
- Não otimize para vaga.
- Não invente dados.
- Preserve a estrutura factual do currículo.
- Retorne somente JSON válido.`;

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
