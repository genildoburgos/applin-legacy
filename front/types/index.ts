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
export interface CandidateProfile {
  id: string;
  userId: string;
  masterData: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface UpsertCandidateProfileDto {
  masterData: Record<string, any>;
}

// --- Resumes ---
export interface Resume {
  id: string;
  candidateId: string;
  targetLanguage: string;
  jobDescription?: string;
  resumeData: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateResumeDto {
  candidateId: string;
  targetLanguage: string;
  jobDescription?: string;
  resumeData: Record<string, any>;
}

export interface GenerateResumeDto {
  candidateId: string;
  jobDescription: string;
  targetLanguage: 'pt' | 'en' | 'es';
  resumeData?: Record<string, any>;
}

// --- Dashboard ---
export interface DashboardResponse {
  candidateProfile: CandidateProfile | null;
  resumes: Resume[];
}
