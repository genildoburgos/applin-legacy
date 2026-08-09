import type { AttributionSnapshot, AttributionTouch } from '../../../common/shared/attribution';
import type { ResumeTemplateId } from '../../../infrastructure/renderer/types/pdf-renderer.types';

export type ResumePdfStatus =
  | 'not_generated'
  | 'ready'
  | 'stale'
  | 'failed';

export type ResumeDocxStatus =
  | 'not_generated'
  | 'ready'
  | 'stale'
  | 'failed';

export type ResumeGenerationStatus = 'DRAFT' | 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
export type ResumeFulfillmentStatus = 'NOT_PAID' | 'PAYMENT_PENDING' | 'PAID_AWAITING_GENERATION' | 'FULFILLED' | 'GENERATION_FAILED';

export interface ResumeExtractionSummary {
  available: boolean;
  name?: string;
  latestExperience?: string;
  counts: { experiences: number; education: number; courses: number; projects: number };
  skillGroups: string[];
  missingFields: string[];
  canEdit: boolean;
}

export interface ResumeEntity {
  id: string;
  candidateId: string;
  plan: ResumePlan;
  /**
   * Snapshot ATS canônico: template_key (harvard|linkedin|professional|minimalist|modern),
   * lang, experience com start_date/end_date, education com degree/institution,
   * projects.stack como array, certifications, etc.
   */
  data: Record<string, unknown>;
  originalData?: Record<string, unknown>;
  jobDescription?: string;
  /** Idioma do conteúdo/labels ao gerar otimização e PDF. */
  targetLanguage?: 'pt' | 'en' | 'es';
  /** Score de alinhamento ATS (0-100) denormalizado da análise. */
  alignmentScore?: number;
  firstTouch?: AttributionTouch;
  lastTouch?: AttributionTouch;
  landingPage?: string;
  referrer?: string;
  attribution?: AttributionSnapshot;
  /**
   * Versão canônica do conteúdo do currículo.
   * Incrementa a cada update e invalida o artefato PDF anterior.
   */
  contentVersion?: number;
  generationStatus?: ResumeGenerationStatus;
  fulfillmentStatus?: ResumeFulfillmentStatus;
  generationAttempt?: number;
  generationQueuedAt?: number;
  generationProcessingStartedAt?: number;
  generationLockId?: string;
  generationLockUntil?: number;
  nextGenerationRetryAt?: number;
  draftSource?: 'existing' | 'scratch';
  draftProfile?: Record<string, unknown>;
  extractionSummary?: ResumeExtractionSummary;
  idempotencyKeyHash?: string;
  idempotencyPayloadHash?: string;
  finalizeIdempotencyKeyHash?: string;
  finalizeIdempotencyPayloadHash?: string;
  finalizeMode?: 'FREE' | 'PAID';
  offerId?: string;
  orderId?: string;
  pdfKey?: string;
  pdfUrl?: string;
  pdfStatus?: ResumePdfStatus;
  pdfTemplate?: ResumeTemplateId;
  pdfVersion?: string;
  pdfHash?: string;
  pdfGeneratedAt?: number;
  docxKey?: string;
  docxUrl?: string;
  docxStatus?: ResumeDocxStatus;
  docxTemplate?: ResumeTemplateId;
  docxVersion?: string;
  docxHash?: string;
  docxGeneratedAt?: number;
  publicEditTokenHash?: string;
  /** Encrypted recovery of the original idempotent response; never plaintext. */
  publicEditTokenCiphertext?: string;
  publicEditTokenIssuedAt?: number;
  createdAt: number;
  updatedAt: number;
}
export type ResumePlan = 'FREE' | 'PREMIUM';
