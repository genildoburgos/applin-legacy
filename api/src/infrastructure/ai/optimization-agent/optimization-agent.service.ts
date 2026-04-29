import { Injectable, Logger } from '@nestjs/common';
import type { AtsResumeData } from '../extraction-agent/extract-cv.types';
import { AiGatewayService } from '../ai-gateway.service';
import {
  collectMissingAtsFieldHints,
  normalizeAtsResumeData,
} from '../../../common/shared/resume-data-normalize';

/** Prompt do otimizador Gemini — mesmo schema ATS do extrator. */
const OPTIMIZER_SYSTEM_PROMPT = `Especialista em ATS. Otimize o currículo para a vaga sem alterar fatos.

REGRAS:
- Saída: JSON plano (nível raiz), sem markdown, sem explicações.
- Mantenha chaves originais: template_key, lang, name, title, email, phone_e164, phone_display, location, linkedin_url, github_url, website_url, summary, skills, experience, education, certifications, projects, languages.
- Melhore impacto e palavras-chave ATS nos bullets de 'experience' e 'summary'.
- 'lang' deve ser EXATAMENTE o código solicitado na diretiva abaixo.
- Use "" para campos simples vazios. Não invente dados.

ESTRUTURA DE REFERÊNCIA:
{
  "summary": "...",
  "skills": [ { "group": "...", "items": ["..."] } ],
  "experience": [ { "role": "...", "bullets": ["..."] } ],
  "projects": [ { "title": "...", "stack": ["..."], "bullets": ["..."] } ]
}`;

export interface OptimizeResumeInput {
  candidateId: string;
  jobDescription: string;
  resumeData: Record<string, unknown>;
  targetLanguage: 'pt' | 'en' | 'es';
  gerar_melhoria?: boolean;
  gerar_ats_score?: boolean;
}

function buildLanguageDirective(lang: 'pt' | 'en' | 'es'): string {
  return `Diretiva de idioma (obrigatória):
O idioma de saída do JSON gerado deve ser EXATAMENTE '${lang}' (campo raiz "lang" = '${lang}').
- Se 'en': Use terminologia técnica de recrutamento dos EUA/Reino Unido (ex: 'Bachelor of Science', 'Internship').
- Se 'es': Use espanhol profissional neutro.
- Se 'pt': Mantenha o padrão profissional brasileiro.
- A estrutura do JSON deve permanecer idêntica; apenas o conteúdo das strings deve ser traduzido e localizado.`;
}

export interface OptimizeResumeOutput {
  resumeData: AtsResumeData;
  warnings: string[];
  model: string;
}

@Injectable()
export class OptimizationAgentService {
  private readonly logger = new Logger(OptimizationAgentService.name);

  constructor(private readonly aiGateway: AiGatewayService) { }

  async optimize(input: OptimizeResumeInput): Promise<OptimizeResumeOutput> {
    const model = process.env.GEMINI_MODEL_OPTIMIZE ?? 'gemini-2.5-flash';

    const userPrompt = `Descrição da vaga:
${input.jobDescription}

Currículo base (JSON plano):
${JSON.stringify(input.resumeData, null, 2)}`;

    let advancedTipsDirective = '';
    if (input.gerar_ats_score || input.gerar_melhoria) {
      advancedTipsDirective = '\nOBRIGATÓRIO: Além do schema ATS padrão, inclua as seguintes chaves na raiz do JSON se solicitado:';
      if (input.gerar_ats_score) {
        advancedTipsDirective += '\n- "atsScore": (inteiro de 0 a 100 avaliando o currículo contra a vaga)';
      }
      if (input.gerar_melhoria) {
        advancedTipsDirective += '\n- "improvementTips": (Array de strings contendo 3 a 5 dicas acionáveis de melhora)';
      }
    } else {
      advancedTipsDirective = '\nIMPORTANTE: Não inclua chaves extras como "atsScore" ou "improvementTips" na raiz do JSON.';
    }

    const systemPrompt = `${OPTIMIZER_SYSTEM_PROMPT}

${buildLanguageDirective(input.targetLanguage)}${advancedTipsDirective}`;

    const { parsed } = await this.aiGateway.generateJsonFromPrompt(
      systemPrompt,
      userPrompt,
      { operation: 'optimize', candidateId: input.candidateId },
    );

    const { resumeData: rawResumeData, warnings } = this.unwrapResumeData(parsed);
    const resumeData = this.applyAdvancedTipsPolicy(
      rawResumeData,
      !!input.gerar_melhoria,
      !!input.gerar_ats_score,
    );
    const normalized = normalizeAtsResumeData(resumeData, {
      preferredLang: input.targetLanguage,
    });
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
    return {
      resumeData: normalized as unknown as AtsResumeData,
      warnings,
      model,
    };
  }

  private applyAdvancedTipsPolicy(
    resumeData: Record<string, unknown>,
    gerar_melhoria: boolean,
    gerar_ats_score: boolean,
  ): Record<string, unknown> {
    // Defensive: ensure public tiers never receive advanced keys even if model includes them.
    if (!gerar_ats_score && 'atsScore' in resumeData) {
      delete (resumeData as Record<string, unknown>).atsScore;
    }
    if (!gerar_melhoria && 'improvementTips' in resumeData) {
      delete (resumeData as Record<string, unknown>).improvementTips;
    }
    return resumeData;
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
