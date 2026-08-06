import type { ResumeAnalysis } from '@/types';
import type { CanvasStep, RevealSection } from './canvas.steps';

export type TargetLanguage = 'pt' | 'en' | 'es';
export type ResumeLoadOrigin = 'fresh' | 'restored' | null;
export type ExtractionStatus = 'idle' | 'processing' | 'completed' | 'failed';
export type PublicExtractionStatus = 'processing' | 'completed' | 'failed' | 'expired';

export interface PersistedEnvelope<T> {
  version: number;
  savedAt: number;
  data: T;
}

export interface ResumeAccess {
  offerCode?: string | null;
  canDownloadPdf?: boolean;
  canEditBasic?: boolean;
  canEditFull?: boolean;
  canChangeTemplate?: boolean;
  canDownloadDocx?: boolean;
  canViewFullReport?: boolean;
}

export interface InputPayload {
  email: string;
  rawText: string;
  fileBase64: string | null;
  fileName: string | null;
  fileMimeType: string | null;
  jobDescription: string;
  selectedTemplate: string;
  targetLanguage: TargetLanguage;
  extractionId?: string;
  extractionToken?: string;
  extractionSourceHash?: string;
  savedAt: number;
}

export interface CanvasFormDraft {
  jobDescription: string;
  email: string;
  selectedTemplate: string;
  selectedLanguage: string;
  selectedLanguageManual?: boolean;
  sourceMode: string | null;
  rawText: string;
  extractionId?: string;
  extractionToken?: string;
  extractionStatus?: ExtractionStatus;
  extractionSourceHash?: string;
  canvasStep?: CanvasStep | string;
  savedAt: number;
}

export interface PublicGenerateResponse {
  resumeId: string;
  previewData: Record<string, unknown>;
  originalData?: Record<string, unknown>;
  analysis?: ResumeAnalysis | null;
  publicEditToken?: string | null;
  access?: ResumeAccess;
}

export interface PublicRecoveryResponse {
  resumeId: string;
  candidateId: string;
  email: string;
  previewData: Record<string, unknown>;
  originalData?: Record<string, unknown>;
  analysis: ResumeAnalysis | null;
  jobDescription?: string;
  targetLanguage?: TargetLanguage;
  access?: ResumeAccess;
}

export interface CanvasPersistedState {
  email: string;
  resumeId: string;
  publicEditToken: string;
  previewData: Record<string, unknown>;
  originalData?: Record<string, unknown>;
  analysisData: ResumeAnalysis | null;
  selectedTemplate: string;
  targetLanguage: TargetLanguage;
  jobDescription?: string;
  access?: ResumeAccess;
  savedAt: number;
}

export interface PublicExtractionResponse {
  extractionId?: string;
  extractionToken?: string;
  status: 'processing' | 'failed';
}

export interface PublicExtractionStatusResponse {
  status: PublicExtractionStatus;
}

export interface AssistantCanvasContext {
  objective: string;
  refinement: string;
  expiresAt: string;
}

export type ResultPageStatus =
  | 'loading'
  | 'revealing'
  | 'complete'
  | 'error'
  | 'recovering';

export interface RevealConfig {
  staggerDelayMs: number;
  animationDurationMs: number;
}

export interface ResultError {
  type: 'timeout' | 'throttle' | 'generic' | 'session_expired';
  message: string;
  retryAfterMs?: number;
}

export interface CanvasStepValidationInput {
  step: CanvasStep;
  sourceMode: 'file' | 'rawText' | null;
  hasFile: boolean;
  isResumeOcrProcessing: boolean;
  rawText: string;
  jobMode: 'text' | 'ocr' | 'example' | null;
  jobDescription: string;
  targetLanguage: string;
  selectedTemplate: string;
  emailValid: boolean;
}

export interface CanvasRevealState {
  status: ResultPageStatus;
  revealedSections: RevealSection[];
}
