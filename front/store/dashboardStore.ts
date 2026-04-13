import { create } from 'zustand';
import { dashboardService } from '../services/dashboard.service';
import { candidateProfileService } from '../services/candidate-profile.service';
import { resumesService } from '../services/resumes.service';
import { CandidateProfile, Resume, GenerateResumeDto } from '../types';
import { useAuthStore } from './authStore';

interface DashboardState {
  candidateProfile: CandidateProfile | null;
  resumes: Resume[];
  isLoading: boolean;
  
  fetchDashboard: () => Promise<void>;
  uploadPdf: (file: File) => Promise<void>;
  generateResume: (dto: GenerateResumeDto) => Promise<void>;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  candidateProfile: null,
  resumes: [],
  isLoading: false,

  fetchDashboard: async () => {
    set({ isLoading: true });
    try {
      const data = await dashboardService.getDashboard();
      set({ 
        candidateProfile: data.candidateProfile, 
        resumes: data.resumes 
      });
    } catch (error) {
      console.error("Failed to fetch dashboard", error);
    } finally {
      set({ isLoading: false });
    }
  },

  uploadPdf: async (file: File) => {
    set({ isLoading: true });
    try {
      await candidateProfileService.uploadPdf(file);
      // Recarrega o dashboard para refletir o novo candidateProfile (masterData)
      await get().fetchDashboard();
    } catch (error) {
      console.error("Upload failed", error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  generateResume: async (dto: GenerateResumeDto) => {
    set({ isLoading: true });
    try {
      await resumesService.generateResume(dto);
      // Ao gerar currículo, consome 1 crédito e gera novo resume, então recarrega tudo
      await Promise.all([
        get().fetchDashboard(),
        useAuthStore.getState().fetchCredits()
      ]);
    } catch (error) {
      console.error("Failed to generate resume", error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  }
}));
