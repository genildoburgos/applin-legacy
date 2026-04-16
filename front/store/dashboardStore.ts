import { create } from 'zustand';
import { dashboardService } from '../services/dashboard.service';
import { resumesService } from '../services/resumes.service';
import { CandidateProfile, Resume, GenerateResumeDto } from '../types';

interface DashboardState {
  candidateProfile: CandidateProfile | null;
  resumes: Resume[];
  
  // Granular loading states
  isFetchingDashboard: boolean;
  isGenerating: boolean;
  error: string | null;
  
  fetchDashboard: () => Promise<void>;
  generateResume: (dto: GenerateResumeDto) => Promise<Resume>;
  clearError: () => void;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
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
        resumes: data.resumes 
      });
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Erro ao carregar o dashboard';
      set({ error: msg });
      console.error("Failed to fetch dashboard", error);
    } finally {
      set({ isFetchingDashboard: false });
    }
  },

  generateResume: async (dto: GenerateResumeDto) => {
    set({ isGenerating: true, error: null });
    try {
      const newResume = await resumesService.generateResume(dto);
      // Aproveitando o retorno: atualiza o estado localmente sem precisar refetch na lista inteira
      set((state) => ({ resumes: [...state.resumes, newResume] }));
      return newResume; // Devolvido para a UI orquestrar (ex: descontar crédito na authStore e redirecionar)
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Falha ao otimizar currículo';
      set({ error: msg });
      throw error;
    } finally {
      set({ isGenerating: false });
    }
  },

  clearError: () => set({ error: null })
}));
