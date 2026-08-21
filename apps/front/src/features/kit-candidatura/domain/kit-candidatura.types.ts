export type KitCandidaturaStep =
  | 'email'
  | 'situation'
  | 'experience'
  | 'job'
  | 'resume'
  | 'plans'
  | 'conclusion';

export type KitCandidaturaSituation =
  | 'working_change'
  | 'unemployed'
  | 'returning'
  | 'first_job'
  | 'career_change';

export type KitCandidaturaExperience =
  | 'formal'
  | 'self_employed'
  | 'odd_jobs'
  | 'mixed'
  | 'new_area';

export interface KitCandidaturaDraft {
  email: string;
  situation: KitCandidaturaSituation | null;
  experienceType: KitCandidaturaExperience | null;
  jobDescription: string;
  resumeMode: 'file' | 'text' | null;
  resumeRawText: string;
  resumeFileBase64: string | null;
  resumeFileName: string | null;
  resumeFileMimeType: string | null;
  currentStep: KitCandidaturaStep;
  draftId: string | null;
  publicEditToken: string | null;
  createIdempotencyKey: string;
  finalizeIdempotencyKey: string;
  pendingOrderId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface KitCandidaturaStepMeta {
  step: KitCandidaturaStep;
  index: number;
  totalSteps: number;
  label: string;
  title: string;
  subtitle?: string;
}

export interface PersistedKitCandidaturaDraft {
  version: 1;
  data: KitCandidaturaDraft;
  savedAt: number;
  expiresAt: number;
}
