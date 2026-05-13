import { Injectable, Logger } from '@nestjs/common';
import { AiGatewayService } from '../ai-gateway.service';
import type { AnalyzeAlignmentInput, AnalyzeAlignmentOutput } from './analysis-agent.types';

/** Prompt do agente de análise de alinhamento currículo × vaga. */
const ANALYSIS_SYSTEM_PROMPT = `Você analisa o alinhamento entre um currículo otimizado e uma descrição de vaga.

SAÍDA OBRIGATÓRIA:
- Retorne somente JSON válido no nível raiz.
- Sem markdown e sem explicações.

FORMATO:
{
  "alignmentScore": number (0-100),
  "strengths": ["string"],
  "attentionPoints": ["string"],
  "recommendations": ["string"]
}

REGRAS:
- alignmentScore: porcentagem de alinhamento baseada em requisitos atendidos vs total.
- strengths: 3-4 pontos fortes. Máximo 15 palavras por item.
- attentionPoints: 2-3 lacunas. Máximo 15 palavras por item.
- recommendations: 2-3 sugestões práticas. Máximo 15 palavras por item.
- Seja direto e objetivo: cite tecnologias ou habilidades específicas sem explicações longas.
- Não invente requisitos que não estão na vaga.
- Não invente experiências que não estão no currículo.
- Cada item deve ser uma frase curta e acionável, sem introduções ou contexto desnecessário.`;

/** Fallback values when AI returns empty/invalid arrays. */
const FALLBACK_STRENGTHS = ['Currículo enviado com sucesso'];
const FALLBACK_ATTENTION_POINTS = ['Revise o currículo antes de enviar'];
const FALLBACK_RECOMMENDATIONS = ['Revise o alinhamento com a vaga'];

@Injectable()
export class AnalysisAgentService {
  private readonly logger = new Logger(AnalysisAgentService.name);

  constructor(private readonly aiGateway: AiGatewayService) {}

  async analyzeAlignment(input: AnalyzeAlignmentInput): Promise<AnalyzeAlignmentOutput> {
    const model =
      process.env.GEMINI_MODEL_ANALYSIS ?? 'gemini-2.5-flash';

    const languageLabel =
      input.targetLanguage === 'pt'
        ? 'português'
        : input.targetLanguage === 'en'
          ? 'inglês'
          : 'espanhol';

    const userPrompt = `TAREFA:
Analise o alinhamento entre o currículo e a vaga.

DESCRIÇÃO DA VAGA:
${input.jobDescription}

CURRÍCULO OTIMIZADO:
${JSON.stringify(input.resumeData, null, 2)}

Responda em ${languageLabel}.`;

    this.logger.log(
      JSON.stringify({
        event: 'ANALYSIS_STARTED',
        candidateId: input.candidateId,
        model,
        targetLanguage: input.targetLanguage,
      }),
    );

    const { parsed } = await this.aiGateway.generateJsonFromPrompt(
      ANALYSIS_SYSTEM_PROMPT,
      userPrompt,
      { operation: 'extract', candidateId: input.candidateId },
    );

    const result = this.validateAndNormalize(parsed);

    this.logger.log(
      JSON.stringify({
        event: 'ANALYSIS_COMPLETED',
        candidateId: input.candidateId,
        model,
        alignmentScore: result.alignmentScore,
      }),
    );

    return result;
  }

  /**
   * Validates and normalizes the AI response:
   * - Clamps alignmentScore to 0-100
   * - Ensures arrays have at least 1 item (uses fallbacks if empty)
   * - Throws on completely malformed responses (not an object, missing alignmentScore)
   */
  private validateAndNormalize(parsed: unknown): AnalyzeAlignmentOutput {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error(
        'AnalysisAgent: resposta inválida — JSON raiz não é um objeto.',
      );
    }

    const raw = parsed as Record<string, unknown>;

    // Validate alignmentScore — must be present and numeric
    const rawScore = raw['alignmentScore'];
    if (rawScore === undefined || rawScore === null || typeof rawScore !== 'number') {
      throw new Error(
        'AnalysisAgent: campo "alignmentScore" ausente ou não numérico.',
      );
    }
    const alignmentScore = Math.min(100, Math.max(0, Math.round(rawScore)));

    // Validate arrays with graceful fallbacks
    const strengths = this.normalizeStringArray(
      raw['strengths'],
      FALLBACK_STRENGTHS,
    );
    const attentionPoints = this.normalizeStringArray(
      raw['attentionPoints'],
      FALLBACK_ATTENTION_POINTS,
    );
    const recommendations = this.normalizeStringArray(
      raw['recommendations'],
      FALLBACK_RECOMMENDATIONS,
    );

    return { alignmentScore, strengths, attentionPoints, recommendations };
  }

  /**
   * Normalizes a field to a non-empty array of strings.
   * If the field is missing, not an array, or has no valid string items,
   * returns the provided fallback instead of throwing.
   */
  private normalizeStringArray(
    value: unknown,
    fallback: string[],
  ): string[] {
    if (!Array.isArray(value)) {
      return [...fallback];
    }

    const filtered = value
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .map((item) => item.trim());

    if (filtered.length === 0) {
      return [...fallback];
    }

    return filtered;
  }
}
