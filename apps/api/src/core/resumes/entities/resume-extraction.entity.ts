export type ResumeExtractionStatus =
  | 'processing'
  | 'completed'
  | 'failed'
  | 'expired';

export type ResumeExtractionSourceType =
  | 'pdf'
  | 'doc'
  | 'docx'
  | 'png'
  | 'jpg'
  | 'jpeg';

export interface ResumeExtractionEntity {
  id: string;
  tokenHash: string;
  status: ResumeExtractionStatus;
  sourceType: ResumeExtractionSourceType;
  sourceHash: string;
  sourceLanguage?: 'pt' | 'en' | 'es';
  targetLanguage: 'pt' | 'en' | 'es';
  resumeData?: Record<string, unknown>;
  extractedData?: Record<string, unknown>;
  warnings?: string[];
  failureType?: string;
  failureMessage?: string;
  parseMs?: number;
  extractMs?: number;
  createdAt: number;
  updatedAt: number;
  expiresAt: number;
  ttl: number;
}
