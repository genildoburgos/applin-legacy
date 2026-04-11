/**
 * Internal contracts for CV extraction (Gemini in-process).
 * Aligns with docs/plano_migracao_n8n_para_gemini_agents.md §6.
 */
export interface ExtractCvInput {
  candidateId: string;
  sourcePdfKey: string;
  /** Plain text extracted from the PDF (local extraction). */
  documentText: string;
  languageHint?: string;
}

export interface ExtractCvOutput {
  /** Same shape as `resume_data` in n8n payloads (ATS schema, unwrapped). */
  resumeData: Record<string, unknown>;
  warnings: string[];
  model: string;
}
