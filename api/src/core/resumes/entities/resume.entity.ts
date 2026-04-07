export interface ResumeEntity {
  id: string;
  candidateId: string;
  data: Record<string, unknown>;
  jobDescription?: string;
  pdfKey?: string;
  pdfUrl?: string;
  createdAt: number;
  updatedAt: number;
}
