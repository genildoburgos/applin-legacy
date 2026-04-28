import { api } from '../lib/api';
import {
  CreateResumeDto,
  GeneratePdfDto,
  GeneratePdfResponse,
  GenerateResumeDto,
  GenerateResumeFromFileDto,
  GenerateResumeFromFileResponse,
  ResumeData,
  ResumePreviewHtmlResponse,
  Resume,
  ResumeDownloadUrlResponse,
  UpdateResumeDto,
} from '../types';

export const resumesService = {
  createResume: async (dto: CreateResumeDto): Promise<Resume> => {
    const { data } = await api.post<Resume>('/resumes', dto);
    return data;
  },

  generateResume: async (dto: GenerateResumeDto): Promise<Resume> => {
    const { data } = await api.post<Resume>('/resumes/generate', dto);
    return data;
  },

  generateResumeFromFile: async (
    dto: GenerateResumeFromFileDto,
  ): Promise<GenerateResumeFromFileResponse> => {
    const formData = new FormData();
    if (dto.file) formData.append('file', dto.file);
    if (dto.rawText?.trim()) formData.append('rawText', dto.rawText);
    formData.append('jobDescription', dto.jobDescription);
    formData.append('targetLanguage', dto.targetLanguage);

    try {
      // IMPORTANTE: Não definir Content-Type manualmente para FormData!
      // O Axios/Browser precisa gerar o boundary automaticamente.
      const { data } = await api.post<GenerateResumeFromFileResponse>('/resumes/generate-from-file', formData);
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

  getDownloadUrl: async (id: string, expiresInSeconds?: number): Promise<ResumeDownloadUrlResponse> => {
    const params = expiresInSeconds ? { expiresInSeconds } : undefined;
    const { data } = await api.get<ResumeDownloadUrlResponse>(`/resumes/${id}/download-url`, { params });
    return data;
  },

  generatePdf: async (id: string, dto: GeneratePdfDto): Promise<GeneratePdfResponse> => {
    const { data } = await api.post<GeneratePdfResponse>(`/resumes/${id}/pdf`, dto);
    return data;
  },

  async previewHtml(
    resumeId: string,
    dto: { templateId?: 'harvard' | 'minimalist' | 'professional'; resumeData?: ResumeData }, // | 'linkedin' | 'modern'
  ): Promise<ResumePreviewHtmlResponse> {
    const { data } = await api.post<ResumePreviewHtmlResponse>(`/resumes/${id}/preview-html`, dto);
    return data;
  },

  updateResume: async (id: string, updates: UpdateResumeDto): Promise<Resume> => {
    const { data } = await api.patch<Resume>(`/resumes/${id}`, updates);
    return data;
  },

  deleteResume: async (id: string): Promise<void> => {
    await api.delete(`/resumes/${id}`);
  },
};
