import { api } from '@/lib/api';
import type { AttributionSnapshot } from '@/lib/attribution';

export type ServicesLanguage = 'pt' | 'en' | 'es';
export type ServicesTemplate = 'harvard' | 'minimalist' | 'professional' | 'linkedin' | 'modern';

export interface CreateServicesDraftInput {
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

export interface CreateServicesDraftResponse {
  draftId: string;
  status: 'DRAFT';
  publicEditToken: string;
}

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

async function readFileAsBase64(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('file_read_failed'));
    reader.readAsDataURL(file);
  });

  const separatorIndex = dataUrl.indexOf(',');
  if (separatorIndex < 0) throw new Error('file_encoding_failed');
  return dataUrl.slice(separatorIndex + 1);
}

export const publicDraftService = {
  async create(input: CreateServicesDraftInput): Promise<CreateServicesDraftResponse> {
    const fileBase64 = input.file ? await readFileAsBase64(input.file) : undefined;
    const attribution = input.attribution?.firstTouch || input.attribution?.lastTouch
      ? JSON.stringify(input.attribution)
      : undefined;

    const { data } = await api.post<CreateServicesDraftResponse>('/resumes/public/drafts', {
      idempotencyKey: createIdempotencyKey(),
      email: input.email.trim().toLowerCase(),
      rawText: input.rawText?.trim() || undefined,
      fileBase64,
      fileMimeType: input.file?.type || undefined,
      jobDescription: input.jobDescription?.trim() || '',
      targetLanguage: input.targetLanguage,
      selectedTemplate: input.selectedTemplate,
      profession: input.profession.trim(),
      hasJob: input.hasJob,
      sourceType: input.file ? 'upload' : 'old_resume',
      consentGiven: true,
      attribution,
    });

    return data;
  },
};
