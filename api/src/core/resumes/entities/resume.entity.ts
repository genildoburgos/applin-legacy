export interface ResumeEntity {
  id: string;
  candidateId: string;
  plan: ResumePlan;
  hasApplinSeal: boolean;
  /**
   * Snapshot ATS canônico: template_key (harvard|linkedin|professional|minimalist|minimalist-free|modern),
   * lang, experience com start_date/end_date, education com degree/institution,
   * projects.stack como array, certifications, etc.
   */
  data: Record<string, unknown>;
  jobDescription?: string;
  /** Idioma do conteúdo/labels ao gerar otimização e PDF. */
  targetLanguage?: 'pt' | 'en' | 'es';
  pdfKey?: string;
  pdfUrl?: string;
  createdAt: number;
  updatedAt: number;
}

export type ResumePlan = 'FREE' | 'PREMIUM';
