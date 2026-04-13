import { api } from '../lib/api';
import { Resume, CreateResumeDto, GenerateResumeDto } from '../types';

export const resumesService = {
  createResume: async (dto: CreateResumeDto): Promise<Resume> => {
    const { data } = await api.post<Resume>('/resumes', dto);
    return data;
  },

  generateResume: async (dto: GenerateResumeDto): Promise<Resume> => {
    const { data } = await api.post<Resume>('/resumes/generate', dto);
    return data;
  },

  getByCandidateId: async (candidateId: string): Promise<Resume[]> => {
    const { data } = await api.get<Resume[]>(`/resumes/candidate/${candidateId}`);
    return data;
  },

  getById: async (id: string): Promise<Resume> => {
    const { data } = await api.get<Resume>(`/resumes/${id}`);
    return data;
  },

  updateResume: async (id: string, updates: Partial<Resume>): Promise<Resume> => {
    const { data } = await api.patch<Resume>(`/resumes/${id}`, updates);
    return data;
  }
};
