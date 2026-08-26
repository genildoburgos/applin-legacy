import { Injectable, Logger } from '@nestjs/common';
import type { AtsResumeData } from '../interfaces/extract-cv.types';
import { AiGatewayService } from '../../../infrastructure/ai/ai-gateway.service';
import {
  collectMissingAtsFieldHints,
  normalizeAtsResumeData,
} from '../../../common/shared/resume-data-normalize';

const OPTIMIZER_SYSTEM_PROMPT = `Você otimiza currículos e realiza análise ATS simultaneamente.

Retorne APENAS JSON válido, sem markdown, sem explicações.
Formato obrigatório:
{
  "optimizedResume": {
    "template_key": "string",
    "lang": "string",
    "name": "string",
    "title": "string",
    "email": "string",
    "phone_e164": "string",
    "phone_display": "string",
    "location": "string",
    "linkedin_url": "string",
    "github_url": "string",
    "extra_links": [],
    "summary": "string",
    "skills": [],
    "experience": [],
    "education": [],
    "certifications": [],
    "projects": [],
    "languages": []
  },
  "analysis": {
    "alignmentScore": 0,
    "improvements": [{"title":"string","description":"string"}],
    "strengths": ["string"],
    "attentionPoints": ["string"],
    "recommendations": ["string"],
    "resultSummary": "string"
  },
  "compatibilityReport": {
    "alignmentScore": 0,
    "keywords": [],
    "strengths": [],
    "attentionPoints": [],
    "recommendations": []
  }
}

INTEGRIDADE FACTUAL:
- Nunca invente experiências, empresas, cargos, datas, tecnologias, certificações, instituições, métricas ou resultados.
- Não altere dados pessoais, empresas, cargos, instituições ou datas.
- Palavras-chave da vaga só entram com evidência real no currículo.
- Não remova experiências, educação, certificações ou projetos existentes.
- Preserve title, stack, links e demais fatos dos projetos.
- Evite clichês, adjetivos genéricos, frases longas e informações não verificáveis.

OTIMIZAÇÃO:
- Reescreva somente summary (máx 3 frases, máx 550 chars), experience.bullets, skills e projects.bullets.
- Verbos de ação no início dos bullets. Impactos curtos e verificáveis.

LIMITES DA ANÁLISE ATS:
- improvements: entre 2 e 3 itens, com título e descrição objetivos.
- strengths: máx 3 itens, até 15 palavras cada.
- attentionPoints: máx 2 itens, até 15 palavras cada.
- recommendations: máx 2 itens, até 15 palavras cada.
- resultSummary: no idioma alvo, máx 2 frases, máx 320 caracteres. Cite cargo/empresa só se estiver explícito na vaga. Mencione no máximo 3 competências presentes no currículo e somente ajustes realmente realizados. Não repita o score, não prometa entrevista/aprovação/contratação e não invente fatos.`;

export interface OptimizeResumeInput {
  resumeId: string;
  jobDescription: string;
  resumeData: Record<string, unknown>;
  targetLanguage: 'pt' | 'en' | 'es';
  profileContext?: {
    profession?: string;
    situation?: string;
    experienceType?: string;
    sourceType?: 'upload' | 'old_resume' | 'from_scratch';
  };
  // TODO: Reativar na fase pós-MVP com política de plano e validação avançada.
  gerar_melhoria?: boolean;
  // TODO: Reativar na fase pós-MVP com calibração e auditoria de score.
  gerar_ats_score?: boolean;
}

function buildLanguageDirective(lang: 'pt' | 'en' | 'es'): string {
  const hints: Record<'pt' | 'en' | 'es', string> = {
    pt: 'Use português profissional brasileiro. lang="pt".',
    en: 'Use English (US/UK recruiting terminology, e.g. "Bachelor of Science", "Internship"). lang="en".',
    es: 'Use español profesional neutro. lang="es".',
  };
  return `Idioma de saída (obrigatório): ${hints[lang]} Estrutura JSON idêntica; traduza apenas o conteúdo das strings.`;
}

export interface OptimizeAndAnalyzeOutput {
  resumeData: AtsResumeData;
  analysis: {
    alignmentScore: number;
    improvements: Array<{
      title: string;
      description: string;
    }>;
    strengths: string[];
    attentionPoints: string[];
    recommendations: string[];
    resultSummary?: string;
  };
  compatibilityReport: {
    alignmentScore: number;
    keywords: string[];
    strengths: string[];
    attentionPoints: string[];
    recommendations: string[];
  };
  warnings: string[];
  model: string;
}

@Injectable()
export class OptimizationAgentService {
  private readonly logger = new Logger(OptimizationAgentService.name);

  constructor(private readonly aiGateway: AiGatewayService) { }

  async optimize(input: OptimizeResumeInput): Promise<OptimizeAndAnalyzeOutput> {
    const model = process.env.GEMINI_MODEL_OPTIMIZE ?? 'gemini-2.5-flash';

    const profileDirective = input.profileContext?.profession
      ? `CONTEXTO DO CANDIDATO:
- Profissão desejada: ${input.profileContext.profession}
- Situação: ${input.profileContext.situation ?? 'não informada'}
- Tipo de experiência: ${input.profileContext.experienceType ?? 'não informado'}
- Origem: ${input.profileContext.sourceType ?? 'não informada'}

REGRAS PARA ESTE CONTEXTO:
- Direcione título, resumo, habilidades e exemplos para a profissão desejada.
- Se a experiência for autônoma, informal ou composta por bicos, trate-a como experiência profissional legítima.
- Não transforme experiência informal em emprego formal e não invente empresa, datas, clientes ou resultados.
- Para primeiro emprego ou mudança de área, valorize cursos, projetos, atividades e habilidades transferíveis sem inventar experiência.

` : '';

    const userPrompt = `${profileDirective}DESCRIÇÃO DA VAGA:
${input.jobDescription}

CURRÍCULO BASE:
${JSON.stringify(input.resumeData)}

Otimize o currículo para a vaga e gere a análise ATS. Otimização e análise devem estar alinhadas.`;

    const systemPrompt = `${OPTIMIZER_SYSTEM_PROMPT}

${buildLanguageDirective(input.targetLanguage)}`;

    const { parsed } = await this.aiGateway.generateJsonFromPrompt(
      systemPrompt,
      userPrompt,
      { operation: 'optimize_and_analyze', resumeId: input.resumeId },
    );

    const { resumeData: rawResumeData, analysis, compatibilityReport, warnings } = this.parseAndValidateOutput(parsed);
    const normalized = normalizeAtsResumeData(rawResumeData, {
      preferredLang: input.targetLanguage,
    });
    
    const missingHints = collectMissingAtsFieldHints(normalized);
    if (missingHints.length > 0) {
      this.logger.warn(
        JSON.stringify({
          resumeId: input.resumeId,
          operation: 'optimize_and_analyze',
          missingFields: missingHints,
        }),
      );
    }
    return {
      resumeData: normalized as unknown as AtsResumeData,
      analysis,
      compatibilityReport,
      warnings,
      model,
    };
  }

  private parseAndValidateOutput(parsed: unknown): {
    resumeData: Record<string, unknown>;
    analysis: OptimizeAndAnalyzeOutput['analysis'];
    compatibilityReport: OptimizeAndAnalyzeOutput['compatibilityReport'];
    warnings: string[];
  } {
    const warnings: string[] = [];
    
    if (!parsed || typeof parsed !== 'object') {
      warnings.push('Root JSON is not an object; returning empty resume data and fallback analysis');
      return {
        resumeData: {},
        analysis: this.getFallbackAnalysis(),
        compatibilityReport: this.getFallbackCompatibilityReport(),
        warnings,
      };
    }

    const root = parsed as Record<string, any>;
    const resumeData = root.optimizedResume || root.resume_data || root;
    const rawAnalysis = root.analysis || {};
    const rawCompatibility = root.compatibilityReport || {};

    const analysis: OptimizeAndAnalyzeOutput['analysis'] = {
      alignmentScore: typeof rawAnalysis.alignmentScore === 'number' ? rawAnalysis.alignmentScore : 50,
      improvements: Array.isArray(rawAnalysis.improvements) 
        ? rawAnalysis.improvements.filter((i: any) => i && typeof i.title === 'string' && typeof i.description === 'string')
        : [],
      strengths: Array.isArray(rawAnalysis.strengths) 
        ? rawAnalysis.strengths.filter((s: any) => typeof s === 'string') 
        : [],
      attentionPoints: Array.isArray(rawAnalysis.attentionPoints) 
        ? rawAnalysis.attentionPoints.filter((a: any) => typeof a === 'string') 
        : [],
      recommendations: Array.isArray(rawAnalysis.recommendations) 
        ? rawAnalysis.recommendations.filter((r: any) => typeof r === 'string') 
        : [],
    };

    const resultSummary = this.sanitizeResultSummary(rawAnalysis.resultSummary);
    if (resultSummary) {
      analysis.resultSummary = resultSummary;
    } else if (
      Object.prototype.hasOwnProperty.call(rawAnalysis, 'resultSummary') &&
      rawAnalysis.resultSummary !== undefined
    ) {
      warnings.push('Invalid resultSummary returned by optimizer; using frontend fallback');
      this.logger.warn(
        JSON.stringify({
          operation: 'optimize_and_analyze',
          warning: 'invalid_result_summary',
        }),
      );
    }

    const compatibilityReport: OptimizeAndAnalyzeOutput['compatibilityReport'] = {
      alignmentScore: this.clampScore(rawCompatibility.alignmentScore ?? analysis.alignmentScore),
      keywords: this.strings(rawCompatibility.keywords),
      strengths: this.strings(rawCompatibility.strengths, 3),
      attentionPoints: this.strings(rawCompatibility.attentionPoints, 2),
      recommendations: this.strings(rawCompatibility.recommendations, 2),
    };

    return {
      resumeData: typeof resumeData === 'object' && resumeData !== null ? resumeData : {}, 
      analysis,
      compatibilityReport,
      warnings 
    };
  }

  private getFallbackAnalysis(): OptimizeAndAnalyzeOutput['analysis'] {
    return {
      alignmentScore: 50,
      improvements: [],
      strengths: [],
      attentionPoints: [],
      recommendations: [],
    };
  }

  private getFallbackCompatibilityReport(): OptimizeAndAnalyzeOutput['compatibilityReport'] {
    return { alignmentScore: 50, keywords: [], strengths: [], attentionPoints: [], recommendations: [] };
  }

  private clampScore(value: unknown): number {
    return Math.max(0, Math.min(100, Number(value) || 0));
  }

  private strings(value: unknown, limit?: number): string[] {
    const values = Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
    return limit ? values.slice(0, limit) : values;
  }

  private sanitizeResultSummary(value: unknown): string | undefined {
    if (typeof value !== 'string') return undefined;
    const trimmed = value.trim();
    if (!trimmed) return undefined;
    return trimmed.slice(0, 320);
  }
}
