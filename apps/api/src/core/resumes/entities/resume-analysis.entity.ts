export interface ResumeAnalysisEntity {
  id: string;              // partition key (UUID)
  resumeId: string;        // GSI key for lookup by resume
  candidateId: string;
  alignmentScore: number;  // 0-100
  improvements: { title: string; description: string }[];
  strengths: string[];
  attentionPoints: string[];
  recommendations: string[];
  resultSummary?: string;
  language: 'pt' | 'en' | 'es';
  template: string;
  creditsUsed: number;
  createdAt: number;       // epoch ms
}
