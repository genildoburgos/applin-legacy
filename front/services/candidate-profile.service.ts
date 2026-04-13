import { api } from '../lib/api';
import { CandidateProfile, UpsertCandidateProfileDto, UploadPdfResponse } from '../types';

export const candidateProfileService = {
  getOwnProfile: async (): Promise<CandidateProfile | null> => {
    const { data } = await api.get<CandidateProfile | null>('/candidate-profile');
    return data;
  },

  updateProfile: async (dto: UpsertCandidateProfileDto): Promise<CandidateProfile> => {
    const { data } = await api.patch<CandidateProfile>('/candidate-profile', dto);
    return data;
  },

  uploadPdf: async (file: File): Promise<UploadPdfResponse> => {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post<UploadPdfResponse>('/candidate-profile/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  }
};
