import { create } from 'zustand';

interface EditorHeaderActions {
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  onTemplateAttempt?: (template: string) => Promise<boolean> | boolean;
  onViewAnalysis?: () => void;
  onEditMode?: () => void;
  onViewJobDescription?: () => void;
  onCreateNewVersion?: () => void;
  isAnalysisView?: boolean;
}

interface EditorHeaderStore {
  actions: EditorHeaderActions | null;
  setActions: (actions: EditorHeaderActions) => void;
  clearActions: () => void;
}

export const useEditorHeaderStore = create<EditorHeaderStore>((set) => ({
  actions: null,
  setActions: (actions) => set({ actions }),
  clearActions: () => set({ actions: null }),
}));

