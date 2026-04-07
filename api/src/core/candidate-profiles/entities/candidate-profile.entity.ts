export interface CandidateProfileEntity {
  id: string;
  userId: string;
  name?: string;
  originalPdfKey?: string;
  originalPdfUrl?: string;
  masterData?: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}
