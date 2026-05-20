import { create } from 'zustand';

export type ResumeListSortOption = 'latest' | 'oldest' | 'title';

interface ResumeListUiState {
  searchTerm: string;
  sortBy: ResumeListSortOption;
  setSearchTerm: (value: string) => void;
  setSortBy: (value: ResumeListSortOption) => void;
}

const SORT_OPTIONS: ResumeListSortOption[] = ['latest', 'oldest', 'title'];

const getInitialSort = (): ResumeListSortOption => {
  if (typeof window === 'undefined') {
    return 'latest';
  }

  const stored = window.localStorage.getItem('applin_resume_sort');
  return SORT_OPTIONS.includes(stored as ResumeListSortOption)
    ? (stored as ResumeListSortOption)
    : 'latest';
};

export const useResumeListUiStore = create<ResumeListUiState>((set) => ({
  searchTerm: '',
  sortBy: getInitialSort(),
  setSearchTerm: (value) => set({ searchTerm: value }),
  setSortBy: (value) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('applin_resume_sort', value);
    }
    set({ sortBy: value });
  },
}));

