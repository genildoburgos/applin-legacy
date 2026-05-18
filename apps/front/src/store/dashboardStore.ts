import { create } from 'zustand';
import { dashboardService } from '../services/dashboard.service';
import { resumesService } from '../services/resumes.service';
import { CandidateProfile, Resume, GenerateResumeDto, GenerateResumeResponse } from '../types';

interface DashboardState {
  candidateProfile: CandidateProfile | null;
  resumes: Resume[];

  isFetchingDashboard: boolean;
  isGenerating: boolean;
  error: string | null;

  fetchDashboard: () => Promise<void>;
  generateResume: (dto: GenerateResumeDto) => Promise<GenerateResumeResponse>;
  clearError: () => void;
}

function readErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null && 'response' in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    const message = response?.data?.message;
    if (typeof message === 'string' && message.length > 0) return message;
  }
  return fallback;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  candidateProfile: null,
  resumes: [],
  isFetchingDashboard: false,
  isGenerating: false,
  error: null,

  fetchDashboard: async () => {
    set({ isFetchingDashboard: true, error: null });
    try {
      const data = await dashboardService.getDashboard();
      set({
        candidateProfile: data.candidateProfile,
        resumes: data.resumes,
      });
    } catch (error: unknown) {
      set({ error: readErrorMessage(error, 'Erro ao carregar o dashboard') });
      console.error('Failed to fetch dashboard', error);
    } finally {
      set({ isFetchingDashboard: false });
    }
  },

  generateResume: async (dto: GenerateResumeDto) => {
    set({ isGenerating: true, error: null });
    try {
      const generated = await resumesService.generateResume(dto);
      const generatedResumeId = generated.resumeId ?? generated.id;
      if (generatedResumeId) {
        try {
          const newResume = await resumesService.getById(generatedResumeId);
          set((state) => ({ resumes: [...state.resumes, newResume] }));
        } catch {
          // Non-fatal: generation succeeded, but refreshing list can still happen elsewhere.
        }
      }
      return generated;
    } catch (error: unknown) {
      set({ error: readErrorMessage(error, 'Falha ao otimizar curriculo') });
      throw error;
    } finally {
      set({ isGenerating: false });
    }
  },

  clearError: () => set({ error: null }),
}));
