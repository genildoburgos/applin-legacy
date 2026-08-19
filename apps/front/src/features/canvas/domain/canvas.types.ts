import type { ResumeAnalysis } from '@/types';
import type { CanvasStep, RevealSection } from './canvas.steps';

export type TargetLanguage = 'pt';
export type ResumeLoadOrigin = 'fresh' | 'restored' | null;
export type ExtractionStatus = 'idle' | 'processing' | 'completed' | 'failed';
export type PublicExtractionStatus = 'processing' | 'completed' | 'failed' | 'expired';
export type PublicDraftGenerationStatus = 'DRAFT' | 'QUEUED' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
export type CanvasSituation = 'working_change' | 'unemployed' | 'returning' | 'first_job';
export type CanvasExperienceType = 'formal' | 'self_employed' | 'odd_jobs' | 'mixed' | 'new_area';
export type CanvasResumeStatus = 'new' | 'old' | 'none';
export type PlanId = 'CURRICULUM_PRO' | 'APPLICATION_KIT' | 'INTERVIEW_KIT';

export interface CanvasProfileContext {
  profession: string;
  situation: CanvasSituation;
  experienceType: CanvasExperienceType;
  resumeStatus: CanvasResumeStatus;
  hasJob: boolean;
}

export interface CanvasPersonalData {
  fullName: string;
  city: string;
  phone: string;
  linkedin: string;
}

export interface CanvasExperienceEntry {
  role: string;
  organization: string;
  period: string;
  activities: string;
}

export interface CanvasEducationEntry {
  level: string;
  course: string;
  institution: string;
  status: 'completed' | 'in_progress';
}

export interface CanvasFromScratchData {
  personalData: CanvasPersonalData;
  experiences: CanvasExperienceEntry[];
  education: CanvasEducationEntry[];
  skills: string[];
}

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
  profession?: string;
  situation?: CanvasSituation;
  experienceType?: CanvasExperienceType;
  resumeStatus?: CanvasResumeStatus;
  hasJob?: boolean;
  fromScratchData?: CanvasFromScratchData;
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
  draftId?: string;
  publicEditToken?: string;
  draftStatus?: PublicDraftGenerationStatus;
  generationStatus?: PublicDraftGenerationStatus;
  createIdempotencyKey?: string;
  finalizeIdempotencyKey?: string;
  preGenerationOffer?: 'FREE' | 'PDF_ONLY' | 'COMPLETE';
  pendingOrderId?: string;
  savedAt: number;
}

export interface CanvasFormDraft {
  profession?: string;
  situation?: CanvasSituation;
  experienceType?: CanvasExperienceType;
  resumeStatus?: CanvasResumeStatus;
  hasJob?: boolean;
  fromScratchData?: CanvasFromScratchData;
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
  profession?: string;
  situation?: string | null;
  experienceType?: string | null;
  resumeStatus?: string | null;
  hasJob?: boolean;
  sourceMode: 'file' | 'rawText' | null;
  hasFile: boolean;
  isResumeOcrProcessing: boolean;
  rawText: string;
  jobDescription: string;
  targetLanguage: 'pt';
  selectedTemplate: string;
  emailValid: boolean;
}

export interface CanvasRevealState {
  status: ResultPageStatus;
  revealedSections: RevealSection[];
}
