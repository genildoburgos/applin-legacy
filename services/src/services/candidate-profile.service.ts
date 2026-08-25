import { api } from '../lib/api';
import {
  CandidateProfile,
  ExtractCandidateProfileFromPdfDto,
  ExtractCandidateProfileFromPdfResponse,
  UpsertCandidateProfileDto,
} from '../types';

export const candidateProfileService = {
  getOwnProfile: async (): Promise<CandidateProfile | null> => {
    const { data } = await api.get<CandidateProfile | null>('/candidate-profile');
    return data;
  },

  updateProfile: async (dto: UpsertCandidateProfileDto): Promise<CandidateProfile> => {
    const { data } = await api.patch<CandidateProfile>('/candidate-profile', dto);
    return data;
  },

  extractBaseFromPdf: async (
    dto: ExtractCandidateProfileFromPdfDto,
  ): Promise<ExtractCandidateProfileFromPdfResponse> => {
    const formData = new FormData();
    formData.append('file', dto.file);
    const { data } = await api.post<ExtractCandidateProfileFromPdfResponse>(
      '/candidate-profile/extract-base-from-pdf',
      formData,
    );
    return data;
  },
};
