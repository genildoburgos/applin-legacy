// --- Auth ---
export interface LoginDto {
  email: string;
  senha?: string;
}

export interface TokenResponse {
  access_token: string;
}

// --- Users ---
export interface PublicUser {
  id: string;
  nome: string;
  email: string;
  role: string;
}

export interface CreditsResponse {
  credits: number;
}

export interface UpdateMeDto {
  nome?: string;
  email?: string;
  senhaAtual?: string;
  novaSenha?: string;
}

// --- Billing ---
export interface CheckoutResponse {
  initPoint: string;
  preferenceId: string;
}

// --- Candidate Profile ---
export type ResumeData = Record<string, unknown>; // Aliased para evitar 'any' espalhados

export interface CandidateProfile {
  id: string;
  userId: string;
  masterData: ResumeData;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertCandidateProfileDto {
  masterData: ResumeData;
}

export interface GenerateResumeFromFileDto {
  file?: File;
  rawText?: string;
  jobDescription: string;
  targetLanguage: 'pt' | 'en' | 'es';
}

export interface GenerateResumeFromFileResponse {
  candidateId: string;
  resumeId: string;
  warnings?: string[];
}

export interface ResumeDownloadUrlResponse {
  url: string;
}

// --- Resumes ---
export interface Resume {
  id: string;
  candidateId: string;
  targetLanguage: string;
  jobDescription?: string;
  resumeData: ResumeData;
  createdAt: string;
  updatedAt: string;
}

export interface CreateResumeDto {
  targetLanguage: string;
  jobDescription?: string;
  resumeData: ResumeData;
}

export interface GenerateResumeDto {
  candidateId: string;
  jobDescription: string;
  targetLanguage: 'pt' | 'en' | 'es';
  resumeData?: ResumeData;
}

// --- Dashboard ---
export interface DashboardResponse {
  candidateProfile: CandidateProfile | null;
  resumes: Resume[];
}
