import { api } from '@/lib/api';
import type { AttributionSnapshot } from '@/lib/attribution';

export type ServicesLanguage = 'pt' | 'en' | 'es';
export type ServicesTemplate = 'harvard' | 'minimalist' | 'professional' | 'linkedin' | 'modern';

export interface CreateKitCandidateInput {
  email: string;
  rawText?: string;
  file?: File | null;
  jobDescription?: string;
  profession: string;
  targetLanguage: ServicesLanguage;
  selectedTemplate: ServicesTemplate;
  hasJob: boolean;
  attribution?: AttributionSnapshot;
}

export interface CreateKitCandidateResponse {
  resumeId: string;
  candidateId: string;
  status: 'READY';
  warnings?: string[];
}

export const kitCandidateService = {
  async create(input: CreateKitCandidateInput): Promise<CreateKitCandidateResponse> {
    const formData = new FormData();
    if (input.file) formData.append('file', input.file);
    if (input.rawText?.trim()) formData.append('rawText', input.rawText.trim());
    formData.append('email', input.email.trim().toLowerCase());
    formData.append('jobDescription', input.jobDescription?.trim() || '');
    formData.append('targetLanguage', input.targetLanguage);

    const { data } = await api.post<CreateKitCandidateResponse>('/kits/public/candidates', formData);
    return data;
  },
};
