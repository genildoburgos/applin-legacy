import { api } from '../lib/api';
import {
  CreateResumeDto,
  GeneratePdfDto,
  GeneratePdfResponse,
  GenerateResumeDto,
  GenerateResumeFromFileDto,
  GenerateResumeFromFileResponse,
  GenerateResumeResponse,
  ResumeAnalysis,
  ResumeData,
  ResumePreviewHtmlResponse,
  Resume,
  ResumeDownloadUrlResponse,
  UpdateResumeDto,
} from '../types';
import type { ResumeAccess } from '@/lib/resumeAccess';

export const resumesService = {
  createResume: async (dto: CreateResumeDto): Promise<Resume> => {
    const { data } = await api.post<Resume>('/resumes', dto);
    return data;
  },

  generateResume: async (
    dto: GenerateResumeDto,
    options?: { signal?: AbortSignal },
  ): Promise<GenerateResumeResponse> => {
    const { data } = await api.post<GenerateResumeResponse>('/resumes/generate', dto, {
      signal: options?.signal,
    });
    return data;
  },

  generateResumeFromFile: async (
    dto: GenerateResumeFromFileDto,
    options?: { signal?: AbortSignal },
  ): Promise<GenerateResumeFromFileResponse> => {
    const formData = new FormData();
    if (dto.file) formData.append('file', dto.file);
    if (dto.rawText?.trim()) formData.append('rawText', dto.rawText);
    formData.append('jobDescription', dto.jobDescription);
    formData.append('targetLanguage', dto.targetLanguage);

    try {
      // IMPORTANTE: Não definir Content-Type manualmente para FormData!
      // O Axios/Browser precisa gerar o boundary automaticamente.
      const { data } = await api.post<GenerateResumeFromFileResponse>('/resumes/generate-from-file', formData, {
        signal: options?.signal,
      });
      return data;
    } catch (error) {
      console.error('[Frontend] Erro na rota /resumes/generate-from-file:', error);
      throw error;
    }
  },

  getMyResumes: async (limit?: number): Promise<Resume[]> => {
    const params = limit ? { limit } : undefined;
    const { data } = await api.get<Resume[]>('/resumes', { params });
    return data;
  },

  listResumes: async (limit?: number): Promise<Resume[]> => {
    const params = limit ? { limit } : undefined;
    const { data } = await api.get<Resume[]>('/resumes', { params });
    return data;
  },

  getById: async (id: string): Promise<Resume> => {
    const { data } = await api.get<Resume>(`/resumes/${id}`);
    return data;
  },

  getDownloadUrl: async (
    id: string,
    options?: { expiresInSeconds?: number; disposition?: 'inline' | 'attachment' },
  ): Promise<ResumeDownloadUrlResponse> => {
    const params = {
      ...(options?.expiresInSeconds ? { expiresInSeconds: options.expiresInSeconds } : {}),
      ...(options?.disposition ? { disposition: options.disposition } : {}),
    };
    const { data } = await api.get<ResumeDownloadUrlResponse>(`/resumes/${id}/download-url`, { params });
    return data;
  },

  generatePdf: async (id: string, dto: GeneratePdfDto): Promise<GeneratePdfResponse> => {
    const { data } = await api.post<GeneratePdfResponse>(`/resumes/${id}/pdf`, dto);
    return data;
  },

  async previewHtml(
    resumeId: string,
    dto: { templateId?: string; resumeData?: ResumeData },
  ): Promise<ResumePreviewHtmlResponse> {
    const { data } = await api.post<ResumePreviewHtmlResponse>(`/resumes/${resumeId}/preview-html`, dto);
    return data;
  },

  async previewHtmlPublic(
    resumeId: string,
    dto: { templateId?: string; resumeData?: Record<string, unknown> | null },
    publicEditToken?: string,
  ): Promise<ResumePreviewHtmlResponse> {
    const headers: Record<string, string> = {};
    if (publicEditToken) {
      headers['x-resume-edit-token'] = publicEditToken;
    }
    const { data } = await api.post<ResumePreviewHtmlResponse>(`/resumes/public/${resumeId}/preview-html`, dto, { headers });
    return data;
  },

  async getPublicAccess(
    resumeId: string,
    publicEditToken?: string,
  ): Promise<ResumeAccess> {
    const headers: Record<string, string> = {};
    if (publicEditToken) {
      headers['x-resume-edit-token'] = publicEditToken;
    }
    const { data } = await api.get<ResumeAccess>(`/resumes/public/${resumeId}/access`, { headers });
    return data;
  },

  updateResume: async (id: string, updates: UpdateResumeDto): Promise<Resume> => {
    const { data } = await api.patch<Resume>(`/resumes/${id}`, updates);
    return data;
  },

  deleteResume: async (id: string): Promise<void> => {
    await api.delete(`/resumes/${id}`);
  },

  getAnalysis: async (resumeId: string): Promise<ResumeAnalysis> => {
    const { data } = await api.get<ResumeAnalysis>(`/resumes/${resumeId}/analysis`);
    return data;
  },
};
