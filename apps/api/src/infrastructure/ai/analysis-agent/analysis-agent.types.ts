/**
 * Tipos do agente de análise de alinhamento currículo × vaga.
 */

export interface AnalyzeAlignmentInput {
  /** ID do candidato (para logging e rastreamento). */
  candidateId: string;
  /** Descrição da vaga alvo. */
  jobDescription: string;
  /** Dados do currículo já otimizado (JSON ATS). */
  resumeData: Record<string, unknown>;
  /** Idioma de saída da análise. */
  targetLanguage: 'pt' | 'en' | 'es';
}

export interface AnalyzeAlignmentOutput {
  /** Porcentagem de alinhamento (0-100). */
  alignmentScore: number;
  /** Pontos fortes do currículo em relação à vaga (1-5 itens). */
  strengths: string[];
  /** Lacunas ou divergências entre currículo e vaga (1-4 itens). */
  attentionPoints: string[];
  /** Sugestões práticas para o candidato (1-4 itens). */
  recommendations: string[];
}
