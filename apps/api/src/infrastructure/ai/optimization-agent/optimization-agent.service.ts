import { Injectable, Logger } from '@nestjs/common';
import type { AtsResumeData } from '../extraction-agent/extract-cv.types';
import { AiGatewayService } from '../ai-gateway.service';
import {
  collectMissingAtsFieldHints,
  normalizeAtsResumeData,
} from '../../../common/shared/resume-data-normalize';

const OPTIMIZER_SYSTEM_PROMPT = `Você otimiza currículos e realiza análise ATS simultaneamente.

SAÍDA OBRIGATÓRIA:
Retorne APENAS um JSON válido, sem markdown e sem explicações.
Formato obrigatório:
{
  "optimizedResume": {
    // Preserve exatamente as chaves do schema principal:
    // template_key, lang, name, title, email, phone_e164, phone_display, location, linkedin_url, github_url, extra_links, summary, skills, experience, education, certifications, projects, languages.
    // Mantenha os tipos.
  },
  "analysis": {
    "alignmentScore": 0, // Avaliação realista de 0 a 100
    "improvements": [
      { "title": "string", "description": "string" }
    ],
    "strengths": ["string"],
    "attentionPoints": ["string"],
    "recommendations": ["string"]
  }
}

REGRAS DE INTEGRIDADE FACTUAL:
- Nunca invente empresas, datas, cargos, tecnologias, certificações, experiências ou instituições.
- Todas as informações devem existir no currículo original.
- Palavras-chave da vaga só podem ser adicionadas quando houver evidência real no currículo.
- Preserve projetos existentes (title, stack, links).

REGRAS DA ANÁLISE ATS (LIMITES RÍGIDOS):
- strengths: máximo de 3 itens, até 15 palavras cada.
- attentionPoints: máximo de 2 itens, até 15 palavras cada.
- recommendations: máximo de 2 itens, até 15 palavras cada.
- improvements: entre 2 e 3 melhorias realizadas, com título curto e descrição direta.

REGRAS DE OTIMIZAÇÃO DE CURRÍCULO:
- Reescreva summary (max 3 frases, max 550 chars), experience.bullets, skills e projects.bullets.
- Prefira verbos de ação no início dos bullets.
- Objetivos e impactos curtos, claros e verificáveis.
- Evite frases longas e genéricas.`;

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

    const userPrompt = `TAREFA:
Adapte o currículo base para a descrição da vaga abaixo e realize a análise ATS.

DESCRIÇÃO DA VAGA:
${input.jobDescription}

CURRÍCULO BASE JÁ EXTRAÍDO E NORMALIZADO:
${JSON.stringify(input.resumeData, null, 2)}

INSTRUÇÕES ESPECÍFICAS:
- Siga rigorosamente a estrutura JSON solicitada no System Prompt.
- A otimização e a análise devem estar alinhadas.`;

    const systemPrompt = `${OPTIMIZER_SYSTEM_PROMPT}

${buildLanguageDirective(input.targetLanguage)}`;

    const { parsed } = await this.aiGateway.generateJsonFromPrompt(
      systemPrompt,
      userPrompt,
      { operation: 'optimize_and_analyze', candidateId: input.candidateId },
    );

    const { resumeData: rawResumeData, analysis, warnings } = this.parseAndValidateOutput(parsed);
    const normalized = normalizeAtsResumeData(rawResumeData, {
      preferredLang: input.targetLanguage,
    });
    
    const missingHints = collectMissingAtsFieldHints(normalized);
    if (missingHints.length > 0) {
      this.logger.warn(
        JSON.stringify({
          candidateId: input.candidateId,
          operation: 'optimize_and_analyze',
          missingFields: missingHints,
        }),
      );
    }
    return {
      resumeData: normalized as unknown as AtsResumeData,
      analysis,
      warnings,
      model,
    };
  }

  private parseAndValidateOutput(parsed: unknown): {
    resumeData: Record<string, unknown>;
    analysis: OptimizeAndAnalyzeOutput['analysis'];
    warnings: string[];
  } {
    const warnings: string[] = [];
    
    if (!parsed || typeof parsed !== 'object') {
      warnings.push('Root JSON is not an object; returning empty resume data and fallback analysis');
      return {
        resumeData: {},
        analysis: this.getFallbackAnalysis(),
        warnings,
      };
    }

    const root = parsed as Record<string, any>;
    const resumeData = root.optimizedResume || root.resume_data || root;
    const rawAnalysis = root.analysis || {};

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

    return { 
      resumeData: typeof resumeData === 'object' && resumeData !== null ? resumeData : {}, 
      analysis, 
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
}
