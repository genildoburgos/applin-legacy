import { Injectable, Logger } from '@nestjs/common';
import type { AtsResumeData } from '../extraction-agent/extract-cv.types';
import { AiGatewayService } from '../ai-gateway.service';
import {
  collectMissingAtsFieldHints,
  normalizeAtsResumeData,
} from '../../../common/shared/resume-data-normalize';

/** Prompt do otimizador Gemini — versão leve para MVP. */
const OPTIMIZER_SYSTEM_PROMPT = `Você otimiza currículos para ATS mantendo o schema JSON original.

SAÍDA OBRIGATÓRIA:
- Retorne somente JSON válido no nível raiz.
- Sem markdown e sem explicações.
- Sem wrapper ("resume_data").
- Preserve exatamente as chaves do schema principal:
template_key, lang, name, title, email, phone_e164, phone_display, location, linkedin_url, github_url, website_url, summary, skills, experience, education, certifications, projects, languages.
- Não adicione campos extras.
- Mantenha tipos: strings como "", listas como [] quando vazio.

REGRAS DE CONTEÚDO:
- Preserve fatos: empresas, datas, certificações, instituições, métricas, links e títulos de projeto.
- Não invente tecnologias, resultados, senioridade, cargos ou experiências.
- Use palavras-chave da vaga apenas quando houver evidência no currículo base.
- Evite copiar frases longas do currículo original.
- Evite frases longas e linguagem genérica.

REGRAS DE SUMMARY:
- Máximo de 3 frases.
- Máximo de 550 caracteres.
- Direto, específico e aderente à vaga.

REGRAS DE BULLETS (PT-BR):
- Reescreva bullets com estilo consistente.
- Prefira verbos de ação ou substantivos de ação no início.
- Objetivos e impactos curtos, claros e verificáveis.
- Não repetir textos longos do conteúdo base.

REGRAS DE EXPERIÊNCIA/PROJETOS:
- Preserve role, company, location, start_date, end_date.
- Preserve projetos existentes (title, stack, links).
- Reescreva apenas summary e bullets conforme aderência à vaga, sem alterar fatos.`;

export interface OptimizeResumeInput {
  candidateId: string;
  jobDescription: string;
  resumeData: Record<string, unknown>;
  targetLanguage: 'pt' | 'en' | 'es';
  // TODO: Reativar na fase pós-MVP com política de plano e validação avançada.
  gerar_melhoria?: boolean;
  // TODO: Reativar na fase pós-MVP com calibração e auditoria de score.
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

    const userPrompt = `TAREFA:
Adapte o currículo base para a descrição da vaga abaixo.

DESCRIÇÃO DA VAGA:
${input.jobDescription}

CURRÍCULO BASE JÁ EXTRAÍDO E NORMALIZADO:
${JSON.stringify(input.resumeData, null, 2)}

INSTRUÇÕES ESPECÍFICAS:
- Gere uma versão final do currículo otimizada para esta vaga.
- Preserve todos os fatos do currículo base.
- Não invente tecnologias, cargos, empresas, datas, métricas, certificações ou projetos.
- Não adicione campos extras fora do schema principal.
- Reescreva summary, experience.bullets, skills e projects.bullets.
- Priorize as experiências e projetos com maior aderência à vaga.
- Use palavras-chave da vaga somente quando houver evidência no currículo base.
- Retorne somente JSON válido no schema esperado.`;
    // TODO(post-MVP): reativar advancedTipsDirective para atsScore/improvementTips.

    const systemPrompt = `${OPTIMIZER_SYSTEM_PROMPT}

${buildLanguageDirective(input.targetLanguage)}`;

    const { parsed } = await this.aiGateway.generateJsonFromPrompt(
      systemPrompt,
      userPrompt,
      { operation: 'optimize', candidateId: input.candidateId },
    );

    const { resumeData: rawResumeData, warnings } = this.unwrapResumeData(parsed);
    const resumeData = this.stripAdvancedFields(rawResumeData);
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

  private stripAdvancedFields(
    resumeData: Record<string, unknown>,
  ): Record<string, unknown> {
    // MVP: campos avançados ficam desativados por enquanto.
    if ('atsScore' in resumeData) {
      delete (resumeData as Record<string, unknown>).atsScore;
    }
    if ('improvementTips' in resumeData) {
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
