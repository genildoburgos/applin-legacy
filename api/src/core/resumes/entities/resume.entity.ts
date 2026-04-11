export interface ResumeEntity {
  id: string;
  candidateId: string;
  data: Record<string, unknown>;
  jobDescription?: string;
  /** Idioma do conteúdo/labels ao gerar otimização e PDF. */
  targetLanguage?: 'pt' | 'en' | 'es';
  pdfKey?: string;
  pdfUrl?: string;
  createdAt: number;
  updatedAt: number;
}
