export interface CandidateProfileEntity {
  id: string;
  userId: string;
  name?: string;
  email?: string;
  phoneE164?: string;
  location?: string;
  masterData?: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}
