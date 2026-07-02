/**
 * Dados personalizados extraídos da análise do currículo para enriquecer
 * os e-mails de recuperação paywall com informações reais (teaser).
 */
export interface PersonalizedRecoveryData {
  /** Score real de alinhamento ATS (0-100). Sempre mostrado quando disponível. */
  alignmentScore: number;

  /** Título da vaga para a qual o currículo foi analisado. */
  jobTitle: string | null;

  /** Keywords do currículo que batem com a vaga (máx 5 exibidas no teaser). */
  matchedKeywords: string[];

  /** Keywords da vaga ausentes no currículo (máx 3 exibidas no teaser). */
  missingKeywords: string[];

  /** Total de keywords identificadas (para mostrar "e mais X..."). */
  totalMatchedCount: number;
  totalMissingCount: number;
}
